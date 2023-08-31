<script setup lang="ts">
/**
 * @see {@link https://vuejs.org/api/sfc-script-setup.html#defineoptions}
 */
defineOptions({
  name: "User",
  inheritAttrs: false,
});


import { updateProfileUser } from "@/api/user";
import { useUserStoreHook } from "@/store/modules/user";
import { UserForm, UserQuery, UserPageVO } from "@/api/user/types";

const userStore = useUserStoreHook();

const userFormRef = ref(ElForm); // 用户表单

/**
 * 密码是否可见
 */
const passwordVisible = ref(false);

const formData = reactive<UserForm>({
  status: 1,
});

const rules = reactive({
  nickname: [{ required: true, message: "用户昵称不能为空", trigger: "blur" }],
  email: [
    {
      pattern: /\w[-\w.+]*@([A-Za-z0-9][-A-Za-z0-9]+\.)+[A-Za-z]{2,14}/,
      message: "请输入正确的邮箱地址",
      trigger: "blur",
    },
  ],
  mobile: [
    {
      pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
      message: "请输入正确的手机号码",
      trigger: "blur",
    },
  ],
});


/**
 * 重置表单
 */
function resetForm() {
  userFormRef.value.resetFields();
  userFormRef.value.clearValidate();

  formData.id = undefined;
  formData.status = 1;
  assignFormData();
}

/**
 * 表单提交
 */
function handleSubmit() {
  const userId = userStore.userId;
  if (userId) {
    formData.id = userId;
    updateProfileUser(userId, formData)
      .then(() => {
        ElMessage.success("修改用户成功");
      });
  }
}


function assignFormData() {
  formData.username = userStore.username;
  formData.nickname = userStore.nickname;
  formData.avatar = userStore.avatar;
  formData.mobile = userStore.mobile;
  formData.email = userStore.email;
  formData.gender = userStore.gender;
  formData.roleIds = userStore.roleIds;
}

onMounted(() => {
  assignFormData();
});
</script>

<template>
  <div class="app-container">
    <el-row :gutter="20" style="margin-top: 10px">
      <el-col :span="8">
        <div class="grid-content bg-purple">
          <el-card shadow="never">
            <template #header>
              <div class="clearfix">
                <span>个人中心</span>
              </div>
            </template>
            <br />
            <div class="name-role">
              <img class="user-avatar" src="@/assets/img/geely-m.png" />
            </div>
            <div class="name-role">
              <b><span class="sender">{{ userStore.username }}</span></b>
            </div>
            <div class="name-role">
              <el-tag v-for="item in userStore.roleNames" :key="item" size="large" type="info" round >{{ item }}</el-tag>
            </div>
            <el-divider></el-divider>
            
            <div class="personal-relation">
              <div class="relation-item">
                所属部门:
                <div style="float: right; padding-right: 20px">{{ userStore.deptName }}</div>
              </div>
            </div>
            <div class="personal-relation">
              <div class="relation-item">
                注册时间：
                <div style="float: right; padding-right: 20px">{{ userStore.createTime }}</div>
              </div>
            </div>
          </el-card>
        </div>
      </el-col>
      <el-col :span="15">
        <div class="grid-content bg-purple">
          <el-card shadow="never">
            <template #header>
              <div class="clearfix">
                <span>基本资料</span>
              </div>
            </template>
            <br />
            <div>
              <el-form
                ref="userFormRef"
                :model="formData"
                :rules="rules"
                label-width="80px"
              >
                <el-form-item label="用户昵称" prop="nickname">
                  <el-input v-model="formData.nickname" placeholder="请输入用户昵称" />
                </el-form-item>
                <el-form-item label="新密码" prop="newPassword">
                  <el-input
                    v-model="formData.newPassword"
                    placeholder="新密码"
                    :type="passwordVisible === false ? 'password' : 'input'"
                  />
                  <span class="mr-2" @click="passwordVisible = !passwordVisible">
                    <svg-icon
                      :icon-class="passwordVisible === false ? 'eye' : 'eye-open'"
                      class="text-muted cursor-pointer"
                    />
                  </span>
                </el-form-item>
                <el-form-item label="原密码" prop="oldPassword">
                  <el-input
                    v-model="formData.oldPassword"
                    placeholder="原密码"
                    :type="passwordVisible === false ? 'password' : 'input'"
                  />
                </el-form-item>
                <el-form-item label="性别" prop="gender">
                  <el-select v-model="formData.gender" placeholder="请选择">
                    <el-option label="未知" :value="0" />
                    <el-option label="男" :value="1" />
                    <el-option label="女" :value="2" />
                  </el-select>
                </el-form-item>

                <el-form-item label="手机号码" prop="mobile">
                  <el-input
                    v-model="formData.mobile"
                    placeholder="请输入手机号码"
                    maxlength="11"
                  />
                </el-form-item>

                <el-form-item label="邮箱" prop="email">
                  <el-input
                    v-model="formData.email"
                    placeholder="请输入邮箱"
                    maxlength="50"
                  />
                </el-form-item>
              </el-form>
              <div class="dialog-footer">
                <el-button type="primary" @click="handleSubmit">提交</el-button>
                <el-button type="warning" @click="resetForm">重置</el-button>
              </div>
            </div>
          </el-card>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<style lang="scss" scoped>
//卡片样式
.text {
  font-size: 14px;
}

.item {
  margin-bottom: 18px;
}

.clearfix:before,
.clearfix:after {
  display: table;
  content: "";
}
.clearfix:after {
  clear: both;
}

.box-card {
  width: 100%;
}
//文本样式区
.name-role {
  font-size: 18px;
  padding: 5px;
  text-align: center;
}
.sender {
  text-align: center;
}
.registe-info {
  text-align: center;
  padding-top: 10px;
}
.personal-relation {
  font-size: 16px;
  padding: 0px 5px 15px;
  margin-right: 1px;
  width: 100%;
}

.relation-item {
  padding: 12px;
}
.dialog-footer {
  padding-top: 10px;
  padding-left: 10%;
}
//布局样式区
.el-row {
  margin-bottom: 20px;
  &:last-child {
    margin-bottom: 0;
  }
}

.el-select,
.el-input {
  width: 400px;
}

.el-tag {
  margin-left: 8px;
  font-size: 15px;
}

.bg-purple {
  background: #d3dce6;
}
.grid-content {
  border-radius: 4px;
  min-height: 36px;
}
</style>
