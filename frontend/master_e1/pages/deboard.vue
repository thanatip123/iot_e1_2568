<template>
  <v-parallax src="" height="600">
    <v-container fill-height>
      <v-row align="center" justify="center">
        <v-col cols="12" md="6">
          <v-card class="pa-6 rounded-xl shadow-lg" elevation="12" style="background: rgba(255, 255, 255, 0.9);">
            <v-card-title class="justify-center text-center">
              <h1 class="text-h3 font-weight-bold text-basil mb-4">Dashboard</h1>
            </v-card-title>

            <!-- ปุ่มเปิด/ปิดไฟ -->
            <v-row class="mb-6" justify="center" align="center" dense>
              <v-col cols="6" sm="4">
                <v-btn
                  block
                  large
                  color="success"
                  class="white--text"
                  elevation="4"
                  @click="setLight(1)"
                  :ripple="true"
                >
                  <v-icon left>mdi-lightbulb-on</v-icon> เปิดไฟ
                </v-btn>
              </v-col>
              <v-col cols="6" sm="4">
                <v-btn
                  block
                  large
                  color="error"
                  class="white--text"
                  elevation="4"
                  @click="setLight(0)"
                  :ripple="true"
                >
                  <v-icon left>mdi-lightbulb-off</v-icon> ปิดไฟ
                </v-btn>
              </v-col>
            </v-row>

            <!-- สถานะไฟ -->
            <div class="status-light mb-6" :class="lightStateClass">
              <v-icon x-large class="mr-3">{{ lightIcon }}</v-icon>
              <span class="text-h5 font-weight-bold">สถานะไฟ: {{ lightState }}</span>
            </div>


          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </v-parallax>
</template>

<script>
import { io } from "socket.io-client";
import axios from "axios";

export default {
  data() {
    return {
      temperature: 0,
      humidity: 0,
      lightState: "OFF",
    };
  },
  computed: {
    lightStateClass() {
      return {
        "green--text": this.lightState === "ON",
        "red--text": this.lightState === "OFF",
        "status-light-on": this.lightState === "ON",
        "status-light-off": this.lightState === "OFF",
      };
    },
    lightIcon() {
      return this.lightState === "ON" ? "mdi-lightbulb-on" : "mdi-lightbulb-off";
    },
  },
  methods: {
    async setLight(state) {
      try {
        const token = localStorage.getItem("token");
        await axios.post("http://localhost:7000/light", { state }, {
          headers: { Authorization: `Bearer ${token}` },
        });
        this.lightState = state === 1 ? "ON" : "OFF";
      } catch (err) {
        console.error(err);
      }
    },
  },
  mounted() {
    const socket = io("http://localhost:7000");
    socket.on("อุณหภูมิ", (data) => this.temperature = data);
    socket.on("ความชื้น", (data) => this.humidity = data);
    socket.on("lightStatus", (data) => this.lightState = data);
  },
};
</script>

<style scoped>
.status-light {
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.4rem;
  transition: all 0.3s ease;
}
.status-light-on {
  color: #4caf50;
}
.status-light-off {
  color: #f44336;
}

.gradient-temp {
  background: linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%);
  color: white;
  transition: transform 0.3s;
}
.gradient-temp:hover {
  transform: translateY(-5px);
}

.gradient-humidity {
  background: linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%);
  color: white;
  transition: transform 0.3s;
}
.gradient-humidity:hover {
  transform: translateY(-5px);
}

.v-card-title h1 {
  color: #3f51b5;
}
</style>
