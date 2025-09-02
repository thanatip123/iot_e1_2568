<template>
  <div>
    <v-sheet border rounded>
      <v-data-table
        :headers="headers"
        :items="books"
        :hide-default-footer="books.length < 11"
      >
        <!-- แถบเครื่องมือด้านบน -->
        <template v-slot:top>
          <v-toolbar flat>
            <v-toolbar-title>
              <v-icon
                color="medium-emphasis"
                icon="mdi-book-multiple"
                size="x-small"
                start
              ></v-icon>
              สมาชิก
            </v-toolbar-title>

            <v-btn color="warning" @click="logout"> Logout </v-btn>

            <v-btn
              class="me-2"
              prepend-icon="mdi-plus"
              rounded="lg"
              text="เพิ่มสมาชิก"
              border
              @click="add"
            ></v-btn>
          </v-toolbar>
        </template>

        <!-- 🎯 เพิ่มช่องรูปภาพ -->
        <template v-slot:item.pic="{ item }">
          <v-img
            :src="`http://localhost:7000/uploads/${item.pic}`"
            max-width="60"
            max-height="60"
            cover
            class="rounded"
          ></v-img>
        </template>

        <!-- ปุ่มแก้ไข/ลบ -->
        <template v-slot:item.actions="{ item }">
          <div class="d-flex ga-2 justify-end">
            <v-icon
              color="medium-emphasis"
              icon="mdi-pencil"
              size="small"
              @click="edit(item.id)"
            ></v-icon>
            <v-icon
              color="medium-emphasis"
              icon="mdi-delete"
              size="small"
              @click="remove(item.id)"
            ></v-icon>
          </div>
        </template>

        <!-- เมื่อไม่มีข้อมูล -->
        <template v-slot:no-data>
          <v-btn
            prepend-icon="mdi-backup-restore"
            rounded="lg"
            text="Reset data"
            variant="text"
            border
            @click="reset"
          ></v-btn>
        </template>
      </v-data-table>
    </v-sheet>

    <v-dialog v-model="dialog" max-width="500">
      <v-card
        :subtitle="`${isEditing ? 'Update' : 'Create'} your favorite book`"
        :title="`${isEditing ? 'Edit' : 'Add'} a Book`"
      >
        <template v-slot:text>
          <v-row>
            <v-col cols="12">
              <v-text-field v-model="record.id" label="ID"></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="record.email" label="email"></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                v-model="record.password"
                label="password"
              ></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="record.status" label="status"></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <div class="mb-2">
                <strong>รูปภาพเดิม:</strong><br />
                <v-img
                  v-if="record.pic"
                  :src="`http://localhost:7000/uploads/${record.pic}`"
                  max-width="120"
                  max-height="120"
                  cover
                  class="rounded"
                ></v-img>
              </div>

              <v-file-input
                label="เลือกรูปใหม่"
                accept="image/*"
                prepend-icon="mdi-camera"
                @change="onDialogFileChange($event)"
              ></v-file-input>
            </v-col>
          </v-row>
        </template>

        <v-divider></v-divider>

        <v-card-actions class="bg-surface-light">
          <v-btn text="Cancel" variant="plain" @click="dialog = false"></v-btn>

          <v-spacer></v-spacer>

          <v-btn text="Save" @click="save"></v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import axios from "axios";
import { onMounted, ref, shallowRef } from "vue";
import { useDate } from "vuetify";

export default {
  data() {
    const adapter = useDate();
    return {
      adapter,
      DEFAULT_RECORD: { id: "", email: "", password: "", status: "", pic: "" },
      books: [],
      record: {
        id: "",
        email: "",
        password: "",
        status: "yes",
        pic: "avatar.jpg",
      },
      dialog: false,
      isEditing: false,
      dialogFile: null,
      headers: [
        { title: "ID", key: "id", align: "start" },
        { title: "E-mail", key: "email" },
        { title: "password", key: "password" },
        { title: "status", key: "status", align: "end" },
        { title: "picture", key: "pic", align: "end" },
        { title: "Actions", key: "actions", align: "end", sortable: false },
      ],
    };
  },

  async mounted() {
    const token = localStorage.getItem("token");

    if (!token) {
      // ถ้าไม่มี token ให้เปลี่ยนเส้นทางไปหน้า login
      this.$router.push("/login");
    }
    this.reset();
 
    // const baseUrl = "http://203.113.123.197:7000" || "http://localhost:7000"
    const baseUrl = "http://localhost:7000";
    const response = await axios.get(`${baseUrl}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const result = response.data.rows;
    console.log("data=", result);
    // this.books = result.data;
    this.books = result;
    console.log("books=", this.books);
  },
  methods: {
    
    logout() {
      localStorage.removeItem("token");
      this.$router.push("/login");
    },

    onDialogFileChange(file) {
      if (file instanceof Event) {
        // กรณีเผื่อไว้ หากใช้ @change แล้วส่ง Event มา
        const realFile = file.target?.files?.[0];
        this.dialogFile = realFile || null;
      } else if (file instanceof File) {
        this.dialogFile = file;
      } else if (Array.isArray(file) && file.length > 0) {
        this.dialogFile = file[0];
      } else {
        this.dialogFile = null;
      }
    },
    add() {
      this.isEditing = false;
      this.record = { ...this.DEFAULT_RECORD };
      this.dialog = true;
    },
    edit(id) {
      this.isEditing = true;
      const found = this.books.find((book) => book.id === id);
      this.record = { ...found };
      this.dialog = true;
    },
    async remove(id) {
      const index = this.books.findIndex((book) => book.id === id);
      console.log("id=", id);
      console.log("index=", index);
      const response = await axios.delete(
        `http://localhost:7000/delete-user/${id}`
      );
      const data = response.data;
      console.log(data);
      // this.books.splice(index, 1)
    },
    async save() {
      const formData = new FormData();
      formData.append("email", this.record.email);
      formData.append("password", this.record.password);
      formData.append("status", this.record.status);

      if (this.dialogFile) {
        formData.append("photo", this.dialogFile); // แนบไฟล์ใหม่
      } else {
        formData.append("photoName", this.record.pic); // ใช้ชื่อไฟล์เดิม
      }
      const url = this.isEditing
        ? `http://localhost:7000/edit-user/${this.record.id}`
        : `http://localhost:7000/add-user`;

      const response = await axios.post(url, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      console.log(this.isEditing ? "✔ updated" : "✔ inserted", response.data);

      this.dialog = false;
      this.dialogFile = null;
    },
    reset() {
      this.dialog = false;
      this.record = { ...this.DEFAULT_RECORD };
      this.books = [
        {
          id: 1,
          title: "To Kill a Mockingbird",
          author: "Harper Lee",
          genre: "Fiction",
          year: 1960,
          pages: 281,
        },
        {
          id: 5,
          title: "Dune",
          author: "Frank Herbert",
          genre: "Sci-Fi",
          year: 1965,
          pages: 412,
        },
      ];
    },
  },
};
</script>
