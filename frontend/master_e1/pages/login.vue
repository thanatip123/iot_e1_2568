<template>
  <v-sheet class="mx-auto pa-6" width="400" elevation="6" rounded>
    <v-card-title class="text-h5 font-weight-bold justify-center mb-4">
      Login
    </v-card-title>

    <v-form ref="form" v-model="valid">
      <v-text-field
        v-model="email"
        label="E-mail"
        type="email"
        prepend-inner-icon="mdi-email"
        :rules="[v => !!v || 'กรุณากรอกอีเมล', v => /.+@.+\..+/.test(v) || 'อีเมลไม่ถูกต้อง']"
        required
        outlined
        dense
      ></v-text-field>

      <v-text-field
        v-model="password"
        label="Password"
        type="password"
        prepend-inner-icon="mdi-lock"
        :rules="[v => !!v || 'กรุณากรอกรหัสผ่าน']"
        required
        outlined
        dense
        class="mt-3"
      ></v-text-field>

      <v-alert
        v-if="errorMessage"
        type="error"
        dense
        class="my-3"
        border="left"
        colored-border
        elevation="2"
      >
        {{ errorMessage }}
      </v-alert>

      <v-row class="mt-4" dense>
        <v-col cols="12">
          <v-btn
            color="success"
            block
            :loading="loading"
            :disabled="loading || !valid"
            @click="doLogin"
            elevation="2"
          >
            Login
          </v-btn>
        </v-col>

        <v-col cols="12">
          <v-btn
            color="error"
            block
            :disabled="loading"
            @click="reset"
            outlined
          >
            Reset Form
          </v-btn>
        </v-col>
      </v-row>
    </v-form>
  </v-sheet>
</template>

<script>
import axios from "axios";

export default {
  data() {
    return {
      email: "",
      password: "",
      loading: false,
      valid: false,
      errorMessage: "",
    };
  },

  methods: {
    async doLogin() {
      this.errorMessage = "";

      if (!this.$refs.form.validate()) return;

      this.loading = true;

      try {
        const response = await axios.post("http://localhost:7000/login", {
          email: this.email,
          password: this.password,
        });

        if (response.data.status === "ok") {
          localStorage.setItem("token", response.data.token);
          this.$router.push("listData");
        } else {
          this.errorMessage = response.data.message || "อีเมลหรือรหัสผ่านไม่ถูกต้อง";
          this.reset(false);
        }
      } catch (error) {
        console.error("Login error:", error);
        this.errorMessage = error.response?.data?.message || "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้";
      } finally {
        this.loading = false;
      }
    },

    reset(clearAll = true) {
      if (clearAll) {
        this.email = "";
        this.password = "";
      }
      this.errorMessage = "";
      this.$refs.form?.resetValidation();
    },
  },
};
</script>

<style scoped>
.v-sheet {
  background-color: #fafafa;
}
</style>
