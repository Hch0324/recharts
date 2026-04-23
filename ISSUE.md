# Issue 描述：实现高可用性 WaterfallChart 瀑布图组件

## 1. 模拟的用户真实请求

> 我现在要基于 Recharts 库封装一个高可用的 WaterfallChart 瀑布图组件，先跟你说下核心需求，顺便加几个高难度要求，麻烦你帮我分析现有代码结构，再完整实现，保证和 Recharts 原有架构无缝集成、完全向后兼容。

> 基础需求我就不多说了：
> - 清晰展示初始值、各类增量值、最终累计值
> - 正负数值用不同颜色自动区分，视觉上一目了然
> - 必须带数值连接线，完整呈现数据的累积变化过程
> - 支持数据标签、数值自定义显示，样式可灵活配置
> - 百分百兼容 Recharts 原生组件（Legend、Tooltip、ResponsiveContainer 这些都要无缝用）

> 高难度要求：
> - 支持多层级分组瀑布图，不只是单维度，能做多分类嵌套展示
> - 支持自定义总计节点，可手动开启 / 关闭自动合计、自定义合计文案
> - 支持负值归零锚点、跨负值区间的连接线智能校准，不会出现视觉错位
> - 支持动态数据格式化（百分比、千分位、货币符号），Tooltip 和标签自动同步
> - 支持动画效果（入场动画、数据更新动画），和 Recharts 原生动画风格统一
> - 支持横向 / 纵向两种布局切换，一套配置兼容两种展示形态
> - 严格保持类型安全，用 TypeScript 完整定义 Props，和 Recharts 类型体系对齐
> - 支持空数据、异常数据容错（0 值、单条数据、全负数据都能正常渲染不报错）

## 2. 验收标准

### 主验收路径

#### 功能验收测试（F1）：基础瀑布图功能
- **运行命令**：在 React 项目中导入并使用 WaterfallChart 组件
- **检查内容**：图表是否正确显示初始值、增量值、累计值
- **期望结果**：
  - 正数显示为绿色，负数显示为红色
  - 总计节点显示为蓝色
  - 数值连接线正确显示
  - 数据标签显示正确

#### 功能验收测试（F2）：高级功能
- **运行命令**：使用多层级分组数据、自定义总计节点、负值锚点、数据格式化等功能
- **检查内容**：
  - 多层级数据是否正确嵌套显示
  - 自定义总计节点是否生效
  - 负值锚点是否正确处理
  - 数据格式化是否生效
  - 动画效果是否流畅
  - 横向/纵向布局切换是否正常

#### 功能验收测试（F3）：容错处理
- **运行命令**：使用空数据、单条数据、全负数据测试
- **检查内容**：图表是否能正常渲染，无错误
- **期望结果**：
  - 空数据不报错
  - 单条数据正常显示
  - 全负数据正确处理

### 辅助验证（Verifier）

#### 问题复现测试（P1）：功能缺失验证
- **运行命令**：检查 init 状态下是否存在 WaterfallChart 相关文件
- **期望结果**：init 目录中不存在 WaterfallChart 相关文件

#### 功能验收测试（F1）：文件存在验证
- **运行命令**：检查 final 状态下是否存在 WaterfallChart 相关文件
- **期望结果**：final 目录中存在以下文件：
  - src/chart/WaterfallChart.tsx
  - src/cartesian/WaterfallBar.tsx
  - src/cartesian/WaterfallConnectorLine.tsx
  - storybook/stories/API/chart/WaterfallChart.stories.tsx

#### 功能验收测试（F2）：类型定义验证
- **运行命令**：运行 TypeScript 类型检查
- **期望结果**：类型检查通过，无错误

## 3. 技术栈

- **框架**：React + TypeScript
- **构建工具**：Vite
- **包管理**：npm
- **图表库**：Recharts

## 4. 实现范围

### 新增文件：
- `src/chart/WaterfallChart.tsx` - 核心图表组件
- `src/cartesian/WaterfallBar.tsx` - 瀑布图柱状图组件
- `src/cartesian/WaterfallConnectorLine.tsx` - 连接线组件
- `storybook/stories/API/chart/WaterfallChart.stories.tsx` - Storybook 示例

### 修改文件：
- `src/index.ts` - 导出新组件

## 5. 验证步骤

1. **环境准备**：
   ```bash
   bash reproduce.sh
   ```

2. **基础功能验证**：
   - 运行 Storybook：`npm run storybook`
   - 查看 WaterfallChart 示例

3. **高级功能验证**：
   - 测试多层级分组数据
   - 测试自定义总计节点
   - 测试负值锚点
   - 测试数据格式化
   - 测试动画效果
   - 测试横向/纵向布局切换

4. **容错验证**：
   - 测试空数据
   - 测试单条数据
   - 测试全负数据

5. **类型检查**：
   ```bash
   npm run check-types-lib
   ```

## 6. 预期交付物

- 完整的 WaterfallChart 组件实现
- 类型定义文件
- Storybook 示例
- 验证脚本

## 7. 评分标准

- **功能完整性**：所有需求功能是否实现
- **代码质量**：TypeScript 类型定义是否完整，代码风格是否良好
- **兼容性**：是否与 Recharts 原生组件无缝集成
- **性能**：动画效果是否流畅，渲染是否高效
- **容错**：是否能处理异常数据情况
- **文档**：Storybook 示例是否完整，使用说明是否清晰