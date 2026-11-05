const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const file = path.join(__dirname, 'prefix-sum.html');
assert.ok(fs.existsSync(file), '尚未实现交互演示');
const html = fs.readFileSync(file, 'utf8');
const source = html.match(/<script id="algorithm">([\s\S]*?)<\/script>/)[1];
const ctx = vm.createContext({});
vm.runInContext(source, ctx);
const plain = value => JSON.parse(JSON.stringify(value));
const model = ctx.parseInput('5, 8, 12, 6', '1 2\n2 4');
const steps = ctx.buildSteps(model);
assert.deepEqual(plain(steps.at(-1).s), [0, 5, 13, 25, 31]);
assert.deepEqual(plain(steps.at(-1).results), [13, 26]);
assert.deepEqual(plain(steps[0].s), [0, null, null, null, null]);
assert.deepEqual(plain(steps[1].s), [0, 5, null, null, null]);
assert.deepEqual(plain(steps[0].results), []);
assert.deepEqual(plain(ctx.buildSteps(ctx.parseInput('-5', '1 1')).at(-1).results), [-5]);
assert.deepEqual(plain(ctx.buildSteps(ctx.parseInput('0 -3 7', '1 1; 1 3; 2 3; 3 3')).at(-1).results), [0, 4, 4, 7]);
assert.deepEqual(plain(ctx.parseInput('1，2\n3', '1,3').a), [1, 2, 3]);
for (const [a, q] of [['', '1 1'], ['1 x', '1 1'], ['1.5', '1 1'], ['1000000', '1 1'], [Array(17).fill('1').join(' '), '1 1'], ['1 2', ''], ['1 2', '0 1'], ['1 2', '2 1'], ['1 2', '1 3'], ['1 2', '1'], ['1 2', '1 2 3'], ['1 2', Array(9).fill('1 2').join('\n')]]) {
    assert.throws(() => ctx.parseInput(a, q), `应拒绝不合法输入：${a} / ${q}`);
}
// 独立逐项累加检验全部合法区间，捕获 l=1 和 l=r 的下标错误。
for (let n = 1; n <= 16; n++) {
    const a = Array.from({length: n}, (_, i) => (i * 7 + n * 3) % 19 - 9);
    for (let l = 1; l <= n; l++) {
        for (let r = l; r <= n; r++) {
            let expected = 0;
            for (let k = l - 1; k < r; k++) expected += a[k];
            const actual = ctx.buildSteps(ctx.parseInput(a.join(' '), `${l} ${r}`)).at(-1);
            assert.equal(actual.results[0], expected);
        }
    }
}
// 写回前保留旧状态；输出到达后才进入已完成查询，重播和回退不能泄露答案。
const original = JSON.stringify(steps);
for (const progress of [0, 0.3, 0.6, 0.99]) {
    const frame = ctx.stepFrame(steps, 1, progress);
    assert.deepEqual(plain(frame.s), [0, null, null, null, null]);
    assert.deepEqual(plain(frame.results), []);
}
assert.deepEqual(plain(ctx.stepFrame(steps, 1, 1).s), [0, 5, null, null, null]);
const last = steps.length - 1;
assert.deepEqual(plain(ctx.stepFrame(steps, last, 0.99).results), [13]);
assert.ok(!ctx.stepFrame(steps, last, 0).title.includes('26'), '输出动作开始前标题不能泄露答案');
assert.deepEqual(plain(ctx.stepFrame(steps, last, 1).results), [13, 26]);
assert.deepEqual(plain(ctx.stepFrame(steps, last - 1, 1).results), [13]);
assert.deepEqual(plain(ctx.stepFrame(steps, last, 0).results), [13]);
const negative = ctx.buildSteps(ctx.parseInput('-5 2', '1 2'));
assert.deepEqual(plain(ctx.stepFrame(negative, 2, 0.5).s), [0, -5, null]);
assert.deepEqual(plain(ctx.stepFrame(negative, 2, 1).s), [0, -5, -3]);
assert.equal(ctx.stepFrame(steps, 1, 0).stage, '读取');
assert.equal(ctx.stepFrame(steps, 1, 0.5).stage, '计算');
assert.equal(ctx.stepFrame(steps, 1, 0.8).stage, '写回');
assert.equal(ctx.stepFrame(steps, 1, 1).stage, '完成');
const copiedFrame = ctx.stepFrame(steps, 1, 1);
copiedFrame.s[1] = 100;
copiedFrame.results.push(100);
assert.equal(JSON.stringify(steps), original, '渲染和重播不能改写历史快照');

// 使用网页实际播放器和可控 RAF 时钟，核对暂停续播的停止边界及调速/旧播放。
const ui = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const playerSource = ['pause', 'move', 'run', 'start'].map(name =>
    ui.match(new RegExp(`function ${name}\\([^]*?\\n\\}`))[0]).join('\n');
function playerHarness() {
    let now = 0, nextId = 0;
    const callbacks = new Map();
    const controls = {play: {setAttribute() {}}, speed: {value: '1'}};
    const player = vm.createContext({steps, stepFrame: ctx.stepFrame,
        position: 0, progress: 1, timer: null, playing: false, autoPlay: false, lastTime: null, hold: 0,
        $: id => controls[id], render() {}, drawFlow() {}, locateTarget() {},
        matchMedia: () => ({matches: false}),
        requestAnimationFrame: callback => { callbacks.set(++nextId, callback); return nextId; },
        cancelAnimationFrame: id => callbacks.delete(id)});
    vm.runInContext(playerSource, player);
    return {player, controls, pending: () => callbacks.size, advance(ms) {
        now += ms;
        const current = [...callbacks.values()];
        callbacks.clear();
        current.forEach(callback => callback(now));
    }};
}
const single = playerHarness();
single.player.move(1);
single.advance(0);
single.advance(400);
single.player.pause();
const pausedProgress = single.player.progress;
single.advance(2000);
assert.equal(single.player.progress, pausedProgress, '暂停期间进度不能变化');
single.player.start();
single.advance(0);
single.advance(1800);
single.advance(650);
assert.equal(single.player.position, 1, '单步暂停续播后必须仍停在本步');
assert.equal(single.player.playing, false);
single.player.start();
single.advance(0);
single.advance(650);
assert.equal(single.player.position, 2, '完成态点击播放仍可进入连续播放');
single.player.pause();
const speed = playerHarness();
speed.player.move(1);
speed.advance(0);
speed.advance(180);
speed.controls.speed.value = '3';
speed.advance(180);
assert.ok(Math.abs(speed.player.progress - 0.4) < 1e-8, '调速沿用已有进度');
speed.player.move(1);
assert.equal(speed.pending(), 1, '快速换步只能保留一个播放回调');
speed.advance(0);
speed.advance(180);
assert.equal(speed.player.position, 2);
assert.ok(Math.abs(speed.player.progress - 0.3) < 1e-8, '旧步骤不能推进当前动画');
console.log('通过：样例、逐步状态、输入拒绝、816 个区间对照、写回/输出/快照及暂停续播/调速/换步播放器回归。');
