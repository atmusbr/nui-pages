<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";
import fetchNui from "@utils/fetchNui";

const isOpen = ref(false);
const src = ref("");
const imageRef = ref(null);

useNuiEvent("Open", (payload) => {
  if (!payload || typeof payload !== "string") {
    fetchNui("Close");
    isOpen.value = false;
    return;
  }
  src.value = payload;
  isOpen.value = true;
});

useNuiEvent("Close", () => {
  isOpen.value = false;
});

useKeyboard("Escape", () => {
  if (isOpen.value) {
    fetchNui("Close");
    isOpen.value = false;
  }
});

const onMouseMove = (e) => {
  if (!imageRef.value) return;
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  const rx = ((e.clientX - cx) / cx) * 20;
  const ry = ((e.clientY - cy) / cy) * 20;
  imageRef.value.style.setProperty("--rotateX", rx + "deg");
  imageRef.value.style.setProperty("--rotateY", -ry + "deg");
};

onMounted(() => document.addEventListener("mousemove", onMouseMove));
onUnmounted(() => document.removeEventListener("mousemove", onMouseMove));
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Transition name="zoom">
      <div
        v-if="isOpen"
        class="size-full p-16 flex justify-center items-center relative"
      >
        <img
          ref="imageRef"
          :src="src"
          class="max-w-full max-h-full object-contain transform-gpu transition-transform duration-100 ease-out rounded-lg shadow-image"
          :style="{
            'transform-style': 'preserve-3d',
            transform:
              'perspective(312.5rem) rotateY(var(--rotateX)) rotateX(var(--rotateY))',
          }"
        />
      </div>
    </Transition>
  </div>
</template>
