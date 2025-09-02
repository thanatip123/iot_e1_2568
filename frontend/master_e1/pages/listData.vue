<template>
  <div class="pa-4" style="font-family: sans-serif; max-width: 800px; margin: auto;">
    <h2 class="mb-4">User Management</h2>

    <v-btn color="green" @click="openDialog()" class="mb-4">
      Add New User
    </v-btn>

    <v-data-table
  :headers="headers"
  :items="users"
  item-key="id"
  class="elevation-1"
  dense
>
  <!-- เอา template ของ password ออก -->
  <template #item.actions="{ item }">
    <v-btn color="blue" small class="mr-2" @click="openDialog(item)">
      Edit
    </v-btn>
    <v-btn color="red" small @click="confirmDelete(item.id)">
      Delete
    </v-btn>
  </template>
</v-data-table>


    <!-- Dialog Add/Edit -->
    <v-dialog v-model="dialog" max-width="500px">
      <v-card>
        <v-card-title>
          {{ isEditing ? "Edit User" : "Add User" }}
        </v-card-title>

        <v-card-text>
          <v-text-field v-model="record.email" label="Email"></v-text-field>
          <v-text-field v-model="record.password" label="Password" type="password"></v-text-field>
          <v-select v-model="record.status" :items="['1','0']" label="Status"></v-select>
        </v-card-text>

        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="green" @click="save">Save</v-btn>
          <v-btn color="grey" @click="reset">Cancel</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import axios from "axios";

export default {
  data() {
    return {
      DEFAULT_RECORD: { id: "", email: "", password: "", status: "yes" },
      users: [],
      record: { id: "", email: "", password: "", status: "yes" },
      dialog: false,
      isEditing: false,
      headers: [
        { text: "ID", value: "id" },
        { text: "E-mail", value: "email" },
        { text: "Password", value: "password" },
        { text: "Status", value: "status" },
        { text: "Actions", value: "actions", sortable: false },
      ],
    };
  },

  async mounted() {
    const token = localStorage.getItem("token");
    if (!token) this.$router.push("/login");
    await this.fetchUsers();
  },

  methods: {
    async fetchUsers() {
      const token = localStorage.getItem("token");
      try {
        const response = await axios.get("http://localhost:7000/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        this.users = response.data.rows || [];
      } catch (err) {
        console.error(err);
      }
    },

    openDialog(user = null) {
      if (user) {
        // Edit
        this.isEditing = true;
        this.record = { ...user };
      } else {
        // Add
        this.isEditing = false;
        this.record = { ...this.DEFAULT_RECORD };
      }
      this.dialog = true;
    },

    async save() {
  const payload = {
    email: this.record.email,
    password: this.record.password,
    status: this.record.status,
    dep: this.record.dep,
  };

  const token = localStorage.getItem("token");
  const url = this.isEditing
    ? `http://localhost:7000/edit-user/${this.record.id}`
    : `http://localhost:7000/add-user`;

  try {
    const response = await axios({
      method: this.isEditing ? "put" : "post",
      url,
      data: payload,
      headers: { Authorization: `Bearer ${token}` },
    });

    const userFromServer = response.data.user;

    if (this.isEditing) {
      const index = this.users.findIndex(u => u.id === Number(this.record.id));
      if (index !== -1) this.users.splice(index, 1, userFromServer);
    } else {
      this.users.push(userFromServer);
    }

    this.reset();
  } catch (err) {
    console.error(err);
  }
}
,

    reset() {
      this.dialog = false;
      this.record = { ...this.DEFAULT_RECORD };
    },

    confirmDelete(id) {
      if (confirm("Are you sure to delete this user?")) {
        this.remove(id);
      }
    },

    async remove(id) {
      try {
        await axios.delete(`http://localhost:7000/delete-user/${id}`);
        this.users = this.users.filter(u => u.id !== id);
      } catch (err) {
        console.error(err);
      }
    },

    logout() {
      localStorage.removeItem("token");
      this.$router.push("/login");
    },
  },
};
</script>

<style scoped>
h2 {
  text-align: center;
}
</style>
