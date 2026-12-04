# 课件交付试做

输入使用仓库自编的 [重复输出讲义](../intro-loop/source-讲义版.md)，不含真实学生或外部课程正文。

[逐页分镜示例](storyboard-example.md)初版来自独立的 `courseware-delivery` 调用。2026-12-04 已按新版讲义调整第 9～11 页的快检、出门测和作业，保留 25 页、40 分钟。

第 9 页在第三次输出后提问，教师备注按两种原因追问；第 10 页揭示停止，第 11 页收起答案，用 `n=1` 独立复验。可选交互交接表用代码与当前状态标出暂停、继续及返回页。

本例交付教学分镜和后续验收计划。实际 PPTX、原生备注写入和演示操作在制作时核验。页数取决于本课任务与揭示步骤。

教学结构的两种选择见 [教学推进方式](../../skills/courseware-delivery/references/teaching-paths.md)；视觉与正式 PPTX 的衔接见 [设计协作](../../skills/courseware-delivery/references/design-collaboration.md)。实际新视觉需配合当前环境提供的 `huashu-design`，它不随本仓库分发。

可重做的请求：

> 使用本仓库 skills/courseware-delivery/SKILL.md，根据 examples/intro-loop/source-讲义版.md 制定40分钟课堂课件的逐页分镜与交付验收计划。学生看投影，教师看备注，成品须能带离源资料目录使用。本次仅规划，不生成PPTX、PDF或HTML，不新增编程题。产物放在独立临时课程目录。

检查工具的自动测试：

```sh
python3 -m unittest discover -s tests -p test_check_pptx.py -v
```

测试会在临时目录构造最小ZIP/XML夹具，检查包、备注与关系处理；这些夹具不是可授课课件，不能用来宣称真实渲染通过。
查看 [验证范围](validation.md) 了解本次实际运行与未测内容。
