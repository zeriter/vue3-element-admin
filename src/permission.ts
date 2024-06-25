import router from "@/router";
import { useUserStore, useUserStoreHook } from "@/store/modules/user";
import { usePermissionStoreHook } from "@/store/modules/permission";
import { useStorage } from "@vueuse/core";
import defaultSettings from "@/settings";
import { getUrlParamsByKey, removeUrlParameter } from "./utils/index";

import NProgress from "nprogress";
import "nprogress/nprogress.css";
import { wxLoginApi } from "@/api/auth";

NProgress.configure({ showSpinner: false }); // 进度条
// 免密登录的url参数key
const TOKEN_PARAM = "token";
const permissionStore = usePermissionStoreHook();

// 白名单路由
const whiteList = ["/login"];

router.beforeEach(async (to, from, next) => {
  NProgress.start();
  await ssoLoginWithRoute(to);
  const hasToken = localStorage.getItem("accessToken");
  // console.log("5", hasToken);
  if (hasToken) {
    // console.log("6", to.path);
    if (to.path === "/login") {
      // 如果已登录，跳转首页
      next({ path: "/" });
      NProgress.done();
    } else {
      const userStore = useUserStoreHook();
      const hasRoles = userStore.user.roles && userStore.user.roles.length > 0;
      // console.log("7", hasRoles);
      if (hasRoles) {
        // 未匹配到任何路由，跳转404
        if (to.matched.length === 0) {
          from.name ? next({ name: from.name }) : next("/404");
        } else {
          // 清除url上的token
          removeUrlToken();
          next();
        }
      } else {
        try {
          // console.log("08");
          const { roles } = await userStore.getUserInfo();
          // console.log(8, roles);
          const accessRoutes = await permissionStore.generateRoutes(roles);
          accessRoutes.forEach((route) => {
            router.addRoute(route);
          });
          next({ ...to, replace: true });
        } catch (error) {
          // 移除 token 并跳转登录页
          await userStore.resetToken();
          next(`/login?redirect=${to.path}`);
          NProgress.done();
        }
      }
    }
  } else {
    // console.log(window.location.hash.indexOf('token')!==-1)
    // 未登录可以访问白名单页面
    if (whiteList.indexOf(to.path) !== -1) {
      // 清除url上的token
      removeUrlToken();
      next();
    } else {
      /*else if(to.path==='/case/answer'&&window.location.hash.indexOf('token')!==-1){
      console.log('/case/answer')
      // useUserStore.token =
    } */
      next(`/login?redirect=${to.path}`);
      NProgress.done();
    }
  }
});

router.afterEach((route) => {
  // 设置页面的标题
  if (/(^\/$)|(^\/dashboard$)|(^\/404$)/gi.test(route.path)) {
    document.title = defaultSettings.title;
  } else if (route.meta?.title) {
    document.title = route.meta?.title; // 将路由的name作为页面标题
  }
  NProgress.done();
});

// 处理免登录
async function ssoLoginWithRoute(route: any) {
  if (!route) return;
  const urlToken = getUrlParamsByKey(window.location.hash, TOKEN_PARAM);
  const urlCode = getUrlParamsByKey(window.location.hash, "code");
  const search = window.location.search;
  const code = search.split("&")[0].replace("?code=", "");
  // console.log('urlCode',urlCode)
  const token = useStorage("accessToken", "");
  if ((!urlToken && !urlCode && !code) || token.value) return;
  // console.log('222')
  // 如果是登录页，则不用设置token，否则当token失效时会死循环
  if (route.path !== "/login" && !urlCode) {
    // 覆盖token值
    token.value = urlToken;
  } else if (urlCode || code) {
    // console.log("04", code);
    await wxLoginApi(code || urlCode)
      .then(({ data }) => {
        token.value = data.accessToken;
        delete route.query["code"];
        if (route.fullPath && getUrlParamsByKey(route.fullPath, "code")) {
          route.fullPath = removeUrlParameter(route.fullPath, "code");
        }
        if (route.href && getUrlParamsByKey(route.href, "code")) {
          route.href = removeUrlParameter(route.href, "code");
        }
        // console.log("4", token.value);
      })
      .catch(() => {
        alert("token过期或报错，即将重定向");
        window.location.replace(
          "http://" + window.location.host + "/" + window.location.hash
        );
      });
  }

  // 消费过后移除路由中的token相关信息
  if (route.query && route.query[TOKEN_PARAM]) {
    delete route.query[TOKEN_PARAM];
  }
  if (route.fullPath && getUrlParamsByKey(route.fullPath, TOKEN_PARAM)) {
    route.fullPath = removeUrlParameter(route.fullPath, TOKEN_PARAM);
  }
  if (route.href && getUrlParamsByKey(route.href, TOKEN_PARAM)) {
    route.href = removeUrlParameter(route.href, TOKEN_PARAM);
  }
}

// 移除url中的token
function removeUrlToken() {
  // 清除url上的token
  if (getUrlParamsByKey(window.location.href, TOKEN_PARAM)) {
    history.replaceState(
      {},
      document.title,
      removeUrlParameter(window.location.href, TOKEN_PARAM)
    );
  }
}
