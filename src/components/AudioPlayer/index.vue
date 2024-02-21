<template>
  <div
    class="audio-player-container"
    :style="{ top: top + 'px', left: left + 'px' }"
    v-show="isVisible"
    draggable="true"
  >
    <div class="controls">
      <el-button
        class="play"
        size="large"
        :icon="isPlaying ? VideoPause : VideoPlay"
        @click="togglePlay"
      />
      <div
        class="progress"
        @mousedown="isDragging = true"
        @mouseup="isDragging = false"
      >
        <el-slider
          size="small"
          v-model="currentTime"
          :max="totalTime"
          @change="seek"
        />
        <span>{{ formatTime(currentTime) }} / {{ formatTime(totalTime) }}</span>
      </div>
    </div>
    <!-- 隐藏按钮 -->
    <el-button
      class="hide-button"
      type="text"
      :icon="Close"
      circle
      @click="hidePlayer"
    />
    <audio ref="audio" :src="audioSrc" @timeupdate="updateProgress"></audio>
  </div>
</template>

<script setup lang="ts">
import { ref, defineEmits, onMounted, defineProps } from "vue";
import { Close, VideoPause, VideoPlay } from "@element-plus/icons-vue";

const props = defineProps({
  isVisible: {
    type: Boolean,
    default: false,
  },
  top: {
    type: Number,
    default: 0,
  },
  left: {
    type: Number,
    default: 0,
  },
  audioSrc: {
    required: true,
    type: String,
    default: "",
  },
});

const audio = ref<HTMLAudioElement>();

const currentTime = ref<number>(0);
const totalTime = ref<number>(0);
const isPlaying = ref<Boolean>(false);
const isDragging = ref<Boolean>(false);

onMounted(() => {
  const audioValue = audio.value;
  if (audioValue) {
    audioValue.addEventListener("loadedmetadata", () => {
      totalTime.value = audioValue.duration;
      currentTime.value = 0;
      isPlaying.value = false;
    });
    audioValue.addEventListener("ended", () => {
      isPlaying.value = false;
    });
  }
});

const togglePlay = () => {
  const audioValue = audio.value;
  if (audioValue) {
    if (audioValue.paused) {
      audioValue.play();
      isPlaying.value = true;
    } else {
      audioValue.pause();
      isPlaying.value = false;
    }
  }
};

const updateProgress = () => {
  const audioValue = audio.value;
  if (!isDragging.value && audioValue) {
    currentTime.value = audioValue.currentTime;
  }
};

const seek = () => {
  const audioValue = audio.value;
  if (audioValue) {
    audioValue.currentTime = currentTime.value;
  }
};

const emit = defineEmits(["hide"]);

const hidePlayer = () => {
  const audioValue = audio.value;
  if (audioValue) {
    audioValue.pause();
    isPlaying.value = false;

    emit("hide");
  }
};

function pad(number: number): string {
  return String(number).padStart(2, "0");
}

function formatTime(value: number): string {
  value = Math.floor(value);
  const hours: number = Math.floor(value / 3600);
  const minutes: number = Math.floor((value % 3600) / 60);
  const seconds: number = value % 60;

  return `${hours}:${pad(minutes)}:${pad(seconds)}`;
}
</script>

<style scoped>
.audio-player-container {
  position: fixed; /* 固定定位，相对于视口的位置 */
  z-index: 3; /* 确保在其他元素上面显示 */
  width: 300px;
  height: 80px;
  padding: 10px; /* 内边距 */
  background-color: white; /* 背景色 */
  border: 1px solid #ccc; /* 边框 */
  border-radius: 5px; /* 边框圆角 */
  box-shadow: 0 2px 5px rgb(0 0 0 / 10%); /* 阴影效果 */
}

.controls {
  display: flex; /* 使用 Flexbox 布局 */
  align-items: flex-end;
}

.play {
  margin-bottom: 15px;
}

.progress {
  width: 100%;
  margin-top: 20px;
  margin-left: 20px;
}

.hide-button {
  position: absolute; /* 绝对定位 */
  top: 0; /* 离顶部距离为 0 */
  right: 0; /* 离右侧距离为 0 */
  margin: 0;
}

/* 其他样式可以根据需要自行调整 */
</style>
