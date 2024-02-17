<template>
  <div class="audio-player-container" v-show="isVisible" draggable="true">
    <audio ref="audio1" :src="audioSrc1" @timeupdate="updateProgress"></audio>
    <audio ref="audio2" :src="audioSrc2" @timeupdate="updateProgress"></audio>
    <div class="controls">
      <el-button
        size="large"
        :icon="isPlaying ? VideoPause : VideoPlay"
        @click="togglePlay"
      />
      <div class="progress">
        <el-slider
          size="small"
          v-model="currentTime"
          :max="totalTime"
          @change="seek"
        />
        <span>{{ formatTime(currentTime) }} / {{ formatTime(totalTime) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, defineProps } from "vue";
import { VideoPause, VideoPlay } from "@element-plus/icons-vue";

const props = defineProps({
  isVisible: {
    type: Boolean,
    default: true,
  },
  audioSrc1: {
    required: true,
    type: String,
    default: "",
  },
  audioSrc2: {
    required: true,
    type: String,
    default: "",
  },
});

const audio1 = ref<HTMLAudioElement>();
const audio2 = ref<HTMLAudioElement>();

const currentTime = ref<number>(0);
const totalTime = ref<number>(0);
const isPlaying = ref<Boolean>(false);

onMounted(() => {
  const audioValues = [audio1.value, audio2.value];
  for (const audioValue of audioValues) {
    audioValue.addEventListener("loadedmetadata", () => {
      totalTime.value = audioValue.duration;
      currentTime.value = 0;
      isPlaying.value = false;
    });
  }
});

const togglePlay = () => {
  const audioValues = [audio1.value, audio2.value];
  for (const audioValue of audioValues) {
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
  const audioValues = [audio1.value, audio2.value];
  for (const audioValue of audioValues) {
    currentTime.value = audioValue.currentTime;
  }
};

const seek = () => {
  const audioValues = [audio1.value, audio2.value];
  for (const audioValue of audioValues) {
    audioValue.currentTime = currentTime.value;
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
  height: 70px;
  padding: 10px; /* 内边距 */
  background-color: white; /* 背景色 */
  border: 1px solid #ccc; /* 边框 */
  border-radius: 5px; /* 边框圆角 */
  box-shadow: 0 2px 5px rgb(0 0 0 / 10%); /* 阴影效果 */
}

.controls {
  display: flex; /* 使用 Flexbox 布局 */
  align-items: top; /* 垂直居中 */
}

.progress {
  width: 100%;
  margin-left: 20px;
}

/* 其他样式可以根据需要自行调整 */
</style>
