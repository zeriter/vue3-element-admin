<template>
  <div
    class="lql-tag"
    :class="{ 'lql-tag_active': props.active, 'lql-tag_closable': !props.closable }"
  >
    <div class="lql-tag_box">
      <!-- 分割线 -->
      <div class="lql-tag_divider"></div>
      <div class="lql-tag_content">
        <!-- 标签内容 -->
        <div class="lql-tag_content_text">
          <el-icon v-if="isElIcon" :size="14" class="mr-3px">
            <component :is="iconComponent" />
          </el-icon>
          <div v-else-if="icon" :class="`i-svg:${icon}`" class="size-14px mr-3px" />
          <slot></slot>
        </div>
        <!-- 关闭按钮 -->
        <div class="lql-tag_close" @click.stop="handleClose">
          <svg
            data-v-41cc7a2b=""
            xmlns="http://www.w3.org/2000/svg"
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M18 6 6 18"></path>
            <path d="m6 6 12 12"></path>
          </svg>
        </div>
      </div>
      <!-- 标签背景 -->
      <div class="lql-tag_bg"></div>
      <!-- 角标 -->
      <svg class="lql-tag_corner lql-tag_corner_left" height="7" width="7">
        <path d="M 0 7 A 7 7 0 0 0 7 0 L 7 7 Z" />
      </svg>
      <!-- 右侧角标 -->
      <svg class="lql-tag_corner tag_corner_right" height="7" width="7">
        <path d="M 0 0 A 7 7 0 0 0 7 7 L 0 7 Z" />
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: "LqlTag",
});

const props = defineProps({
  // 是否为活动的标签
  active: {
    type: Boolean,
    default: false,
  },
  // 是否可关闭
  closable: {
    type: Boolean,
    default: false,
  },
  icon: {
    type: String,
    default: "",
  },
});

const emits = defineEmits(["close"]);

const isElIcon = computed(() => props.icon?.startsWith("el-icon"));
const iconComponent = computed(() => props.icon?.replace("el-icon-", ""));
const handleClose = () => {
  console.log("close");
  emits("close");
};
</script>

<style lang="scss" scoped>
.lql-tag {
  // 隐藏第一个标签的分割线
  height: 100%;
  cursor: pointer;
  user-select: none;
  .lql-tag_box {
    position: relative;
    height: calc(100%);
    --tag-primary-color: var(--el-color-primary);
  }
  .lql-tag_content {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
    height: calc(100% - 2px);
    padding: 0 10px;
    transition: all 0.2s;
  }
  // 标签分割线样式
  .lql-tag_divider {
    position: absolute;
    left: -1px;
    width: 1px;
    height: 16px;
    background-color: var(--el-border-color-light);
    opacity: 1;
    transform: translateY(50%);
    transition: all 0.2s;
  }
  .lql-tag_content_text {
    position: relative;
    left: 8px;
    display: flex;
    align-items: center;
    font-size: 12px;
    color: var(--el-text-color-primary);
    transition: all 0.2s;
  }
  .lql-tag_bg {
    position: absolute;
    top: 0;
    z-index: 1;
    width: 100%;
    height: 100%;
    height: calc(100% - 2px);
    border-radius: 8px;
  }
  // 角标样式
  .lql-tag_corner {
    position: absolute;
    bottom: 0;
    display: none;
    opacity: 0.15;
    fill: var(--el-color-primary);
  }
  .lql-tag_corner_left {
    left: 0;
    transform: translateX(-100%);
  }
  .tag_corner_right {
    right: 0;
    transform: translateX(100%);
  }
  // 可关闭标签样式
  .lql-tag_close {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    margin-right: -3px;
    margin-left: 6px;
    color: var(--el-text-color-secondary);
    border-radius: 50%;

    transform: scale(0);
    transition: all 0.2s;
  }
}

// 激活标签样式
.lql-tag_active {
  position: sticky;
  right: 4px;
  left: 4px;
  z-index: 10;
  background-color: var(--el-bg-color);
  .lql-tag_close {
    opacity: 1;
    transform: scale(1);
  }
  .lql-tag_box {
    padding-bottom: 0;
    .lql-tag_content_text {
      left: 0;
      color: var(--el-color-primary);
    }
    .lql-tag_bg {
      height: 100%;
      background: var(--el-color-primary);
      border-radius: 8px 8px 0 0;
      opacity: 0.15;
    }
  }
  .lql-tag_divider {
    opacity: 0;
  }
  .lql-tag_corner {
    display: block;
  }
}

.lql-tag.lql-tag_closable {
  .lql-tag_close {
    display: none;
  }
  .lql-tag_content_text {
    left: 0;
  }
}
.lql-tag:nth-of-type(1) .lql-tag_divider {
  opacity: 0;
}
// 鼠标移入标签样式
.lql-tag:hover {
  .lql-tag_divider {
    opacity: 0;
  }
  .lql-tag_bg {
    background-color: var(--el-color-info-light-8);
  }
  .lql-tag_close {
    opacity: 1;
    transform: scale(1);
  }
  .lql-tag_content_text {
    left: 0;
  }
}

.lql-tag:hover + .lql-tag {
  .lql-tag_divider {
    opacity: 0;
  }
}
.lql-tag.lql-tag_active + .lql-tag {
  .lql-tag_divider {
    opacity: 0;
  }
}
.lql-tag.lql-tag_active:hover {
  .lql-tag_bg {
    background: var(--el-color-primary);
  }
}
.lql-tag .lql-tag_close:hover {
  color: #000;
  background-color: var(--el-color-info-light-3);
}
</style>
