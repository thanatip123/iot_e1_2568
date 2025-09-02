<template>
  <div class="container">
    <h1 class="title">หน้าหลัก</h1>
    <p class="subtitle">เลือกเมนูด้านล่างเพื่อไปยังหน้าต่างๆ</p>

    <div class="button-group">
      <button @click="goTo('listData')">List Data</button>
      <button @click="goTo('deboard')">Deboard</button>
      <button @click="goTo('login')">Login</button>
    </div>
  </div>
</template>

<script>
export default {
  methods: {
    goTo(page) {
      this.$router.push({ name: page });
    }
  }
}
</script>

<style scoped>
/* Container กึ่งกลางจอ Dark Mode */
.container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 80vh;
  padding: 40px 20px;
  font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: linear-gradient(135deg, #37353E, #37353E, #37353E);
  text-align: center;
  border-radius: 16px;
  box-shadow: 0 12px 30px rgba(0,0,0,0.5);
}

/* หัวข้อใหญ่ Dark Mode */
.title {
  font-size: 3rem;
  font-weight: 700;
  color: #e0f7ff;
  margin-bottom: 10px;
  text-shadow: 0 2px 10px rgba(0,0,0,0.7);
}

/* คำอธิบาย */
.subtitle {
  font-size: 1.3rem;
  color: #a0c4ff;
  margin-bottom: 40px;
}

/* กลุ่มปุ่มเรียง Dark Mode */
.button-group {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

/* ปุ่มสวยทันสมัย Dark Mode */
button {
  background: linear-gradient(135deg, #ff758c 0%, #ff7eb3 100%);
  color: white;
  border: none;
  border-radius: 12px;
  padding: 14px 28px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(255,120,140,0.5);
  transition: all 0.3s ease;
}

button:hover {
  background: linear-gradient(135deg, #ff7eb3 0%, #ff758c 100%);
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 10px 25px rgba(255,120,140,0.7);
}
</style>
