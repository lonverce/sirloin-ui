<template>
  <div class="text-body-2 text-medium-emphasis text-center">
    <div>
      <span>
        版权公告 &copy; {{ new Date().getFullYear() }}
        <strong>sirloin.work</strong>
        版权所有。
      </span>
    </div>
    <div>
      <v-chip href="https:beian.miit.gov.cn/" target="_blank" size="small" variant="text">
        <template #prepend>
          <v-img src="https://img.alicdn.com/tfs/TB1..50QpXXXXX7XpXXXXXXXXXX-40-40.png" width="15" height="15"></v-img>
        </template>
        <template #default>
          粤ICP备2025485171号
        </template>
      </v-chip>
    </div>
  </div>
</template>
<script setup lang="ts">
</script>