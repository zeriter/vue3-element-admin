// svgo.config.cjs
module.exports = {
  plugins: [
    // 预设：包含一组常用的默认优化插件
    "preset-default",

    // 移除或自定义默认预设中的特定插件行为
    {
      name: "removeViewBox",
      active: false, // 如果你的项目需要保留 viewBox，可以禁用此插件
    },
    {
      name: "removeDimensions",
      params: {
        removeWidth: true,
        removeHeight: true,
      },
    },
    // {
    //   name: "removeAttrs",
    //   params: {
    //     attrs: "(fill|stroke)", // 移除所有 fill 和 stroke 属性
    //   },
    // },
    // 显式添加或配置常用插件
    "removeDoctype", // 移除 <!DOCTYPE> 声明
    "removeXMLProcInst", // 移除 XML 处理指令
    "removeComments", // 移除注释
    "removeMetadata", // 移除 <metadata> 元素
    "removeTitle", // 移除 <title> 元素
    "removeDesc", // 移除 <desc> 元素（描述）
    "removeUselessDefs", // 移除无用的 <defs> 内容
    // "removeXMLNS", // 移除 xmlns 属性（如果不需要）
    "removeEditorsNSData", // 移除编辑器生成的无用数据（如 Adobe Illustrator 的元数据）
    "cleanupNumericValues", // 清理数值，如将 1.000 改为 1
    "convertColors", // 将颜色值转换为最短形式（如 #ff0000 -> #f00）
    "convertPathData", // 优化路径数据（合并路径、转换形状等）
    "convertTransform", // 优化 transform 属性
    "removeEmptyAttrs", // 移除空的属性
    "removeEmptyContainers", // 移除空的容器元素（如 <g>）
    "mergePaths", // 合并相邻的路径
    "removeHiddenElems", // 移除隐藏的元素（如 display:none）
    "removeUnusedNS", // 移除未使用的命名空间
    "sortAttrs", // 对属性进行排序（可选，对文件大小影响小，但可提高可读性）
    "removeUnknownsAndDefaults", // 移除未知元素和默认值
  ],
};
