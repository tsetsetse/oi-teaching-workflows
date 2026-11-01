# 相同数对：分层思路与正文完整代码示例

这是用于工作流验证的[自编题](source-pairs.md)，不是官方试题。各方法在所属小节内直接展示思路、正确性、复杂度与完整代码；独立文件用于编译与下载，正文代码与文件一致。历史后测记录与本次复验分别说明。

<a id="P1"></a>

## 题目契约与手算

给定 n 个整数，统计 1 <= i < j <= n 且 a[i]=a[j] 的下标数对。输入第一行 n、第二行 n 个整数，输出一行一个整数并换行；1 <= n <= 200000，1 <= a[i] <= 1000000000。样例输入 `5\n2 1 2 2 1\n`，输出 `4\n`。

三个独立计分组各组全过才得分：S1 为30分且 n<=2000；S2 为20分且所有值<=100；S3 为50分且没有额外限制。题目没有提供时空限制或正式隐藏数据。

样例中2出现3次，贡献3对；1出现2次，贡献1对，共4对。i<j排除自己并避免重复计数。若值x出现c次，贡献c(c-1)/2；也可逐个读入，每个x贡献前面已出现的x的数量。

## 从数据范围和性质确定分层路线

| 原条件 | 可利用的限制或性质 | 对应方法与正文代码 | 公开分值 |
| --- | --- | --- | --- |
| S1：n<=2000，值可达10亿 | 规模小，直接枚举下标对 | [A 基础/暴力](#方案-a基础档与暴力枚举)；[C 组合](#方案-c分层组合程序) | 30，整组全过 |
| S2：所有值<=100，n可达200000 | 小值域，可按值开数组统计 | [B 特殊性质](#方案-b特殊性质小值域计数)；[C 组合](#方案-c分层组合程序) | 20，整组全过 |
| S3：完整范围 | 需要摆脱二次枚举与小值域限制 | [D 排序](#方案-d完整解排序后分组)；[E 在线贡献](#方案-e完整解的另一视角在线贡献) | 50，整组全过 |

本题的基础档就是暴力档；已公开的专项条件只有小规模与小值域，不额外编造“全相同”等子任务。S1、S2可重叠，但每组只计一次；多个程序的分数不直接相加。

## 多视角与分层对照

| 方法 | 视角和适用范围 | 时间/空间 | 公开规则上的理论覆盖 | 正文代码与独立完整程序 |
| --- | --- | --- | --- | --- |
| A 基础/暴力 | 枚举每个i<j，适合小n | O(n²)/O(n) | S1：30分范围 | [正文](#方案-a基础档与暴力枚举) · [文件](src/pair-brute.cpp) |
| B 特殊性质 | 小值域频次与组合数，限值<=100 | O(n+100)/O(100) | S2：20分范围 | [正文](#方案-b特殊性质小值域计数) · [文件](src/pair-small-value.cpp) |
| C 分层组合 | 同一程序小n枚举，否则小值域计数 | 对应分支复杂度/O(n) | S1+S2：50分范围 | [正文](#方案-c分层组合程序) · [文件](src/pair-combined.cpp) |
| D 完整解 | 排序后相同值相邻，逐段算组合数 | O(n log n)/O(n) | 三组：100分范围 | [正文](#方案-d完整解排序后分组) · [文件](src/pair-sort.cpp) |
| E 完整解另一视角 | 以较大下标为唯一归属，累计此前频次 | O(n log(k+1))/O(k)，k为不同值数 | 三组：100分范围 | [正文](#方案-e完整解的另一视角在线贡献) · [文件](src/pair-online-map.cpp) |

这些是依据公开条件的算法覆盖，性能前提仍受未提供的正式资源限制影响，正式得分未知。范围外偶然答对也不能扩大可保证覆盖组。最大答案为200000×199999/2=19999900000，需要64位整数。

## 方案 A：基础档与暴力枚举

**适用条件与层次**：S1的小规模基础档，枚举所有下标对；需要数组、循环和条件判断。

**思路与正确性**：让i从左往右移动，j只枚举i右侧的位置。每对i<j恰好出现一次，相等时计数，所以不重不漏。样例中值2贡献3对、值1贡献1对。

**复杂度与边界**：时间O(n²)、空间O(n)。n<=2000时至多比较1999000对；完整范围接近200亿对，不能把这种实现作为完整范围的效率保证。答案使用long long。

### 完整代码

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    long long ans = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = i + 1; j < n; ++j) {
            if (a[i] == a[j]) ++ans;
        }
    }
    cout << ans << '\n';
    return 0;
}
```

独立文件：[pair-brute.cpp](src/pair-brute.cpp)。

**验证位置**：[显式用例清单](cases.json)列出本方案的适用输入输出；[核验记录](verification.md#pairs)区分编译运行、范围外演示与正式得分未知。

## 方案 B：特殊性质——小值域计数

**适用条件与层次**：针对S2“所有值<=100”的特殊性质，n仍可达200000。

**思路与正确性**：把观察对象从“下标对”换成“数值”。cnt[x]记录值x出现的次数，这些位置任选两个构成 `cnt[x] * (cnt[x]-1) / 2` 对；不同值的数对互不重叠，求和即为答案。小值域使大小101的数组足够，省去了两两比较。

**复杂度与边界**：时间O(n+100)、空间O(100)。计数与乘法使用long long。输入含大于100的值时，本程序仅安全读入并输出0，不保证答案正确，不覆盖S1的一般数值和完整范围。

### 完整代码

```cpp
#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    long long cnt[101] = {};
    bool small = true;
    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        if (1 <= x && x <= 100) ++cnt[x];
        else small = false;
    }
    long long ans = 0;
    if (small) {
        for (int x = 1; x <= 100; ++x) {
            ans += cnt[x] * (cnt[x] - 1) / 2;
        }
    }
    // shortcut: 超出小值域仅安全输出 0，需要完整覆盖时改用排序或 map 方案。
    cout << ans << '\n';
    return 0;
}
```

独立文件：[pair-small-value.cpp](src/pair-small-value.cpp)。

**验证位置**：[显式用例清单](cases.json)列出本方案的适用输入输出；[核验记录](verification.md#pairs)区分编译运行、范围外演示与正式得分未知。

## 方案 C：分层组合程序

**适用条件与层次**：同一份提交同时覆盖S1或S2，理论范围合计50分，实际正式得分未知。

**思路与正确性**：先读完并检查条件。n<=2000时用A；否则只有所有值<=100时才用B。两个分支都在各自已经证明的范围内调用，因此同一程序可以覆盖两组，而不是把两份独立提交的分数相加。

**复杂度与边界**：读入及存储O(n)；小n分支O(n²)，小值域分支O(n+100)。两个条件都不满足时仅输出0，不保证完整范围正确。重叠条件落入任一正确分支即可，计分仍按每组一次。

### 完整代码

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> a(n);
    bool small = true;
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
        if (a[i] > 100) small = false;
    }
    long long ans = 0;
    if (n <= 2000) {
        for (int i = 0; i < n; ++i) {
            for (int j = i + 1; j < n; ++j) {
                if (a[i] == a[j]) ++ans;
            }
        }
    } else if (small) {
        long long cnt[101] = {};
        for (int i = 0; i < n; ++i) ++cnt[a[i]];
        for (int x = 1; x <= 100; ++x) {
            ans += cnt[x] * (cnt[x] - 1) / 2;
        }
    }
    // shortcut: 两个条件都不满足时仅安全输出 0，需要完整覆盖时换完整方案。
    cout << ans << '\n';
    return 0;
}
```

独立文件：[pair-combined.cpp](src/pair-combined.cpp)。

**验证位置**：[显式用例清单](cases.json)列出本方案的适用输入输出；[核验记录](verification.md#pairs)区分编译运行、范围外演示与正式得分未知。

## 方案 D：完整解——排序后分组

**适用条件与层次**：处理完整值域和规模；需要补充排序及分段扫描。

**思路与正确性**：排序后，相同的数形成连续的一段。对长度len的一段计算len(len-1)/2，然后移到下一段。排序不改变各值的出现次数；合法数对可按数值唯一归类，各段贡献相加与B相同，但不再依赖值域小。

**复杂度与边界**：时间O(n log n)、显式数组空间O(n)，可覆盖全部公开范围，正式资源限制仍待核对。空段不会被访问，单个元素的贡献为0；段长与答案用long long，避免乘法溢出。

### 完整代码

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    sort(a.begin(), a.end());
    long long ans = 0;
    int l = 0;
    while (l < n) {
        int r = l + 1;
        while (r < n && a[r] == a[l]) ++r;
        long long len = r - l;
        ans += len * (len - 1) / 2;
        l = r;
    }
    cout << ans << '\n';
    return 0;
}
```

独立文件：[pair-sort.cpp](src/pair-sort.cpp)。

**验证位置**：[显式用例清单](cases.json)列出本方案的适用输入输出；[核验记录](verification.md#pairs)区分编译运行、范围外演示与正式得分未知。

## 方案 E：完整解的另一视角——在线贡献

**适用条件与层次**：完整范围的另一解法；需要理解有序map的键值计数。

**思路与正确性**：每个数对唯一归属到较大的下标j。读到x时，cnt[x]就是前面可以与它组成数对的位置数，因此先增加答案，再更新cnt[x]。这个顺序不会把当前位置和自己配成一对。样例逐项新增0、0、1、2、1，共4。

**复杂度与边界**：有k个不同值时，时间O(n log(k+1))、空间O(k)。map按实际出现的值存计数，覆盖10亿值域；累计答案与次数使用long long。全部相同、全部不同和单元素均由同一过程处理。

### 完整代码

```cpp
#include <iostream>
#include <map>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    map<int, long long> cnt;
    long long ans = 0;
    for (int j = 0; j < n; ++j) {
        int x;
        cin >> x;
        ans += cnt[x];
        ++cnt[x];
    }
    cout << ans << '\n';
    return 0;
}
```

独立文件：[pair-online-map.cpp](src/pair-online-map.cpp)。

**验证位置**：[显式用例清单](cases.json)列出本方案的适用输入输出；[核验记录](verification.md#pairs)区分编译运行、范围外演示与正式得分未知。

## 方法比较与迁移

A枚举下标对，B和D按值分组，E按后出现的下标累计贡献；它们从不同归类方式统计同一个集合。C展示部分分如何在一个程序中组合。比较方法时既说明效率，也核对所需前置知识、实现难度和适用条件。

## 验证与演示

历史独立后测完成145次适用运行和2次域外限制演示；公开示例的再验证清单见[cases.json](cases.json)，边界见[核验记录](verification.md#pairs)。这些历史次数不能当作本次新运行证据，也不能换算正式得分。

本次没有生成交互网页。若制作演示，可用样例逐项显示“当前x—此前次数—新增贡献—累计答案”，与E的先计数后更新一致；该建议不是已完成交互验收。
