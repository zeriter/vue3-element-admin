<template>
  <div class="tags-container">
    <span
      v-if="showTagPager"
      class="tags-btn tags-btn_left border-r px-2"
      :class="leftTagPagerClass"
      @click="handleScrollLeft()"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="size-4 h-full"
      >
        <path d="m15 18-6-6 6-6"></path>
      </svg>
    </span>
    <!-- 水平滚动容器 -->
    <el-scrollbar
      ref="scrollbarRef"
      class="scroll-container"
      view-class="flex-y-center gap-3px pt3px px-3px"
      :view-style="{ height: '100%', width: 'fit-content' }"
      @wheel="handleScroll"
      @scroll="handleScrollTags"
      @end-reached="HandleScrollEndReached"
    >
      <!-- <div h-full flex-y-center gap-8px>
        <el-tag
          v-for="tag in visitedViews"
          :key="tag.fullPath"
          h-26px
          cursor-pointer
          :closable="!tag.affix"
          :effect="tagsViewStore.isActive(tag) ? 'dark' : 'light'"
          :type="tagsViewStore.isActive(tag) ? 'primary' : 'info'"
          @click.middle="handleMiddleClick(tag)"
          @contextmenu.prevent="(event: MouseEvent) => openContextMenu(tag, event)"
          @close="closeSelectedTag(tag)"
          @click="
            router.push({
              path: tag.fullPath,
              query: tag.query,
            })
          "
        >
          {{ translateRouteTitle(tag.title) }}
        </el-tag>
      </div> -->

      <template v-for="tag in visitedViews" :key="tag.fullPath">
        <LqlTag
          :active="tagsViewStore.isActive(tag)"
          :closable="!tag.affix"
          :icon="tag.icon"
          @click.middle="handleMiddleClick(tag)"
          @contextmenu.prevent="(event: MouseEvent) => openContextMenu(tag, event)"
          @close="closeSelectedTag(tag)"
          @click="
            router.push({
              path: tag.fullPath,
              query: tag.query,
            })
          "
        >
          {{ translateRouteTitle(tag.title) }}
        </LqlTag>
      </template>
    </el-scrollbar>

    <span
      v-if="showTagPager"
      class="tags-btn tags-btn_right border-l px-2"
      :class="rightTagPagerClass"
      @click="handleScrollRight()"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="size-4 h-full"
      >
        <path d="m9 18 6-6-6-6"></path>
      </svg>
    </span>

    <!-- 标签右键菜单 -->
    <Teleport to="body">
      <ul
        v-show="contextMenu.visible"
        class="contextmenu"
        :style="{ left: contextMenu.x + 'px', top: contextMenu.y + 'px' }"
      >
        <li @click="refreshSelectedTag(selectedTag)">
          <div class="i-svg:refresh" />
          刷新
        </li>
        <li v-if="!selectedTag?.affix" @click="closeSelectedTag(selectedTag)">
          <div class="i-svg:close" />
          关闭
        </li>
        <li @click="closeOtherTags">
          <div class="i-svg:close_other" />
          关闭其它
        </li>
        <li v-if="!isFirstView" @click="closeLeftTags">
          <div class="i-svg:close_left" />
          关闭左侧
        </li>
        <li v-if="!isLastView" @click="closeRightTags">
          <div class="i-svg:close_right" />
          关闭右侧
        </li>
        <li @click="closeAllTags(selectedTag)">
          <div class="i-svg:close_all" />
          关闭所有
        </li>
      </ul>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter, type RouteRecordRaw } from "vue-router";
import { resolve } from "path-browserify";
import { translateRouteTitle } from "@/utils/i18n";
import { usePermissionStore, useTagsViewStore } from "@/store";
import { ScrollbarDirection } from "element-plus";

interface ContextMenu {
  visible: boolean;
  x: number;
  y: number;
}

const router = useRouter();
const route = useRoute();

// 状态管理
const permissionStore = usePermissionStore();
const tagsViewStore = useTagsViewStore();

const { visitedViews } = storeToRefs(tagsViewStore);

// 当前选中的标签
const selectedTag = ref<TagView | null>(null);

// 右键菜单状态
const contextMenu = reactive<ContextMenu>({
  visible: false,
  x: 0,
  y: 0,
});

// 滚动条引用
const scrollbarRef = ref();

// 路由映射缓存，提升查找性能
const routePathMap = computed(() => {
  const map = new Map<string, TagView>();
  visitedViews.value.forEach((tag) => {
    map.set(tag.path, tag);
  });
  return map;
});

// 判断是否为第一个标签
const isFirstView = computed(() => {
  if (!selectedTag.value) return false;
  return (
    selectedTag.value.path === "/dashboard" ||
    selectedTag.value.fullPath === visitedViews.value[1]?.fullPath
  );
});

// 判断是否为最后一个标签
const isLastView = computed(() => {
  if (!selectedTag.value) return false;
  return selectedTag.value.fullPath === visitedViews.value[visitedViews.value.length - 1]?.fullPath;
});

/**
 * 递归提取固定标签
 */
const extractAffixTags = (routes: RouteRecordRaw[], basePath = "/"): TagView[] => {
  const affixTags: TagView[] = [];

  const traverse = (routeList: RouteRecordRaw[], currentBasePath: string) => {
    routeList.forEach((route) => {
      const fullPath = resolve(currentBasePath, route.path);

      // 如果是固定标签，添加到列表
      if (route.meta?.affix) {
        affixTags.push({
          path: fullPath,
          fullPath,
          name: String(route.name || ""),
          title: route.meta.title || "no-name",
          affix: true,
          keepAlive: route.meta.keepAlive || false,
        });
      }

      // 递归处理子路由
      if (route.children?.length) {
        traverse(route.children, fullPath);
      }
    });
  };

  traverse(routes, basePath);
  return affixTags;
};

/**
 * 初始化固定标签
 */
const initAffixTags = () => {
  const affixTags = extractAffixTags(permissionStore.routes);

  affixTags.forEach((tag) => {
    if (tag.name) {
      tagsViewStore.addVisitedView(tag);
    }
  });
};

/**
 * 添加当前路由标签
 */
const addCurrentTag = () => {
  if (!route.meta?.title) return;
  tagsViewStore.addView({
    name: route.name as string,
    title: route.meta.title,
    path: route.path,
    fullPath: route.fullPath,
    affix: route.meta.affix || false,
    keepAlive: route.meta.keepAlive || false,
    query: route.query,
    icon: route.meta.icon,
  });
};

/**
 * 更新当前标签
 */
const updateCurrentTag = () => {
  nextTick(() => {
    const currentTag = routePathMap.value.get(route.path);

    if (currentTag && currentTag.fullPath !== route.fullPath) {
      tagsViewStore.updateVisitedView({
        name: route.name as string,
        title: route.meta?.title || "",
        path: route.path,
        fullPath: route.fullPath,
        affix: route.meta?.affix || false,
        keepAlive: route.meta?.keepAlive || false,
        query: route.query,
      });
    }
  });
};

/**
 * 处理中键点击
 */
const handleMiddleClick = (tag: TagView) => {
  if (!tag.affix) {
    closeSelectedTag(tag);
  }
};

/**
 * 打开右键菜单
 */
const openContextMenu = (tag: TagView, event: MouseEvent) => {
  contextMenu.x = event.clientX;
  contextMenu.y = event.clientY;
  contextMenu.visible = true;

  selectedTag.value = tag;
};

/**
 * 关闭右键菜单
 */
const closeContextMenu = () => {
  contextMenu.visible = false;
};

/**
 * 处理滚轮事件
 */
const handleScroll = (event: WheelEvent) => {
  closeContextMenu();

  const scrollWrapper = scrollbarRef.value?.wrapRef;
  if (!scrollWrapper) return;

  const hasHorizontalScroll = scrollWrapper.scrollWidth > scrollWrapper.clientWidth;
  if (!hasHorizontalScroll) return;

  const deltaY = event.deltaY || -(event as any).wheelDelta || 0;
  const newScrollLeft = scrollWrapper.scrollLeft + deltaY;

  scrollbarRef.value.setScrollLeft(newScrollLeft);
};

/**
 * 滚动距离
 */
const scrollLeft = ref<number>(0);
/**
 * 记录最大滚动距离
 */
const maxScrollLeft = ref<number>();
/**
 * 滚动方向，记录滚动到头，或滚动到结尾
 */
const scrollDirection = ref<ScrollbarDirection | null>(null);
const showTagPager = ref(false);
watch(
  () => visitedViews.value.length,
  () => {
    nextTick(() => {
      showTagPager.value =
        scrollbarRef.value.wrapRef.scrollWidth > scrollbarRef.value.wrapRef.clientWidth;
      maxScrollLeft.value =
        scrollbarRef.value.wrapRef.scrollWidth - scrollbarRef.value.wrapRef.clientWidth;
    });
  }
);
/**
 * 左标签页按钮样式
 */
const leftTagPagerClass = computed(() => {
  return scrollDirection.value === "left" || scrollLeft.value === 0
    ? "pointer-events-none opacity-30"
    : "tags-btn-hover tags-btn-shadow cursor-pointer text-muted-foreground cursor-pointer";
});
/**
 * 右标签页按钮样式
 */
const rightTagPagerClass = computed(() => {
  return maxScrollLeft.value && Math.ceil(scrollLeft.value) >= maxScrollLeft.value
    ? "pointer-events-none opacity-30"
    : "tags-btn-hover tags-btn-shadow cursor-pointer text-muted-foreground cursor-pointer";
});
/**
 * 滚动标签事件，记录滚动距离
 */
const handleScrollTags = ({ scrollLeft: left }: { scrollLeft: number }) => {
  scrollLeft.value = left;
  if (left > 0) {
    scrollDirection.value = null;
  }
};
/**
 * 滚动结束事件，记录滚动方向
 */
const HandleScrollEndReached = (direction: ScrollbarDirection) => {
  scrollDirection.value = direction;
};
/**
 * 左滚动标签
 */
const handleScrollLeft = () => {
  scrollbarRef.value?.scrollTo({
    left: Math.floor(unref(scrollLeft.value) - scrollbarRef.value?.wrapRef.clientWidth / 2),
    animated: true,
  });
};

/**
 * 右滚动标签
 */
const handleScrollRight = () => {
  let n = unref(scrollLeft.value) + Math.ceil(scrollbarRef.value?.wrapRef.clientWidth / 2);
  const maxN = scrollbarRef.value.wrapRef.scrollWidth - scrollbarRef.value.wrapRef.clientWidth;
  if (n > maxN) {
    n = maxN;
  }
  scrollbarRef.value?.scrollTo({
    left: n,
  });
};

/**
 * 监听tags容器宽度变化
 */
const resizeObserver = new ResizeObserver(() => {
  if (!scrollbarRef.value?.wrapRef?.clientWidth) return;
  const n = scrollbarRef.value.wrapRef.scrollWidth - scrollbarRef.value.wrapRef.clientWidth;
  if (n > 0) {
    showTagPager.value = true;
  } else {
    showTagPager.value = false;
  }
  // 容器宽度变化后每次重新计算最大滚动距离
  maxScrollLeft.value =
    scrollbarRef.value.wrapRef.scrollWidth - scrollbarRef.value.wrapRef.clientWidth;
});

/**
 * 刷新标签
 */
const refreshSelectedTag = (tag: TagView | null) => {
  if (!tag) return;

  tagsViewStore.delCachedView(tag);
  nextTick(() => {
    router.replace("/redirect" + tag.fullPath);
  });
};

const handleFormClose = ({ confirm = () => {}, cancel = () => {} }) => {
  ElMessageBox.confirm("当前表单存在未保存的更改，关闭页面将导致数据丢失，是否确认关闭？", "提示", {
    type: "warning",
    confirmButtonText: "关闭",
  })
    .then(() => {
      confirm();
    })
    .catch(() => {
      cancel();
    });
};

const handleClosePage = (tag: TagView, fun = () => {}) => {
  // 如果是表单页面就给出提示，确认后再关闭
  const regex = /\/edit\/[^/]+$/;
  if (tag.path.endsWith("/add") || tag.path.endsWith("/edit") || regex.test(tag.path)) {
    handleFormClose({
      confirm: () => {
        fun();
      },
      cancel: () => {},
    });
  } else {
    fun();
  }
};

/**
 * 关闭标签
 */
const closeSelectedTag = (tag: TagView | null) => {
  if (!tag) return;
  // 如果是表单页面就给出提示，确认后再关闭
  handleClosePage(tag, () => {
    tagsViewStore.delView(tag).then((result: any) => {
      if (tagsViewStore.isActive(tag)) {
        tagsViewStore.toLastView(result.visitedViews, tag);
      }
    });
  });
};

/**
 * 关闭左侧标签
 */
const closeLeftTags = () => {
  if (!selectedTag.value) return;

  tagsViewStore.delLeftViews(selectedTag.value).then((result: any) => {
    const hasCurrentRoute = result.visitedViews.some((item: TagView) => item.path === route.path);

    if (!hasCurrentRoute) {
      tagsViewStore.toLastView(result.visitedViews);
    }
  });
};

/**
 * 关闭右侧标签
 */
const closeRightTags = () => {
  if (!selectedTag.value) return;

  tagsViewStore.delRightViews(selectedTag.value).then((result: any) => {
    const hasCurrentRoute = result.visitedViews.some((item: TagView) => item.path === route.path);

    if (!hasCurrentRoute) {
      tagsViewStore.toLastView(result.visitedViews);
    }
  });
};

/**
 * 关闭其他标签
 */
const closeOtherTags = () => {
  if (!selectedTag.value) return;

  router.push(selectedTag.value);
  tagsViewStore.delOtherViews(selectedTag.value).then(() => {
    updateCurrentTag();
  });
};

/**
 * 关闭所有标签
 */
const closeAllTags = (tag: TagView | null) => {
  tagsViewStore.delAllViews().then((result: any) => {
    tagsViewStore.toLastView(result.visitedViews, tag || undefined);
  });
};

// 右键菜单管理
const useContextMenuManager = () => {
  const handleOutsideClick = () => {
    closeContextMenu();
  };

  watchEffect(() => {
    if (contextMenu.visible) {
      document.addEventListener("click", handleOutsideClick);
    } else {
      document.removeEventListener("click", handleOutsideClick);
    }
  });

  // 组件卸载时清理
  onBeforeUnmount(() => {
    document.removeEventListener("click", handleOutsideClick);
  });
};

// 监听路由变化
watch(
  route,
  () => {
    addCurrentTag();
    updateCurrentTag();
  },
  { immediate: true }
);

// 初始化
onMounted(() => {
  initAffixTags();
  // 监听tags容器宽度变化
  resizeObserver.observe(scrollbarRef.value.wrapRef);
});

// 启用右键菜单管理
useContextMenuManager();
</script>

<style lang="scss" scoped>
// 滚动条样式
:deep(.scroll-container) {
  .el-scrollbar__wrap {
    scroll-behavior: smooth;
  }
  /* 隐藏水平和垂直滚动条 */
  .el-scrollbar__bar.is-horizontal {
    height: 0; /* 隐藏横向滚动条 */
    opacity: 0;
  }
}
.tags-container {
  --tags-container-padding: 33px;
  position: relative;
  display: flex;
  width: 100%;
  height: $tags-view-height;
  padding: 0 var(--tags-container-padding);
  overflow: hidden;
  border-top: 1px solid var(--el-border-color-light);
  border-bottom: 1px solid var(--el-border-color-light);
  .tags-btn {
    z-index: 3;
    width: var(--tags-container-padding);
    height: 100%;
    color: var(--el-text-color-primary);
    border-color: var(--el-border-color-light);
  }
  .tags-btn_left {
    position: absolute;
    bottom: 0;
    left: 0;
  }
  .tags-btn_right {
    position: absolute;
    right: 0;
    bottom: 0;
  }
  .scroll-container {
    flex: 1;
    white-space: nowrap;
    /* 隐藏水平和垂直滚动条 */
    .el-scrollbar__bar.is-horizontal {
      height: 0; /* 隐藏横向滚动条 */
      opacity: 0 !important;
    }
  }
}
.contextmenu {
  position: absolute;
  z-index: 3000;
  padding: 5px 0;
  margin: 0;
  font-size: 12px;
  font-weight: 400;
  color: var(--el-text-color-primary);
  list-style-type: none;
  background: var(--el-bg-color);
  border-radius: 4px;
  box-shadow: var(--el-box-shadow-light);

  li {
    display: flex;
    gap: 8px;
    align-items: center;
    padding: 7px 16px;
    margin: 0;
    cursor: pointer;
    transition: background-color 0.2s;

    &:hover {
      background: var(--el-fill-color-light);
    }
  }
}

.tags-btn-hover {
  &:hover {
    background: var(--el-color-info-light-8);
  }
}
.tags-btn-shadow {
  box-shadow: 0px 0px 12px var(--el-color-info-light-5);
}
</style>
