/**
 * Check if an element has a class
 * @param {HTMLElement} ele
 * @param {string} cls
 * @returns {boolean}
 */
export function hasClass(ele: HTMLElement, cls: string) {
  return !!ele.className.match(new RegExp("(\\s|^)" + cls + "(\\s|$)"));
}

/**
 * Add class to element
 * @param {HTMLElement} ele
 * @param {string} cls
 */
export function addClass(ele: HTMLElement, cls: string) {
  if (!hasClass(ele, cls)) ele.className += " " + cls;
}

/**
 * Remove class from element
 * @param {HTMLElement} ele
 * @param {string} cls
 */
export function removeClass(ele: HTMLElement, cls: string) {
  if (hasClass(ele, cls)) {
    const reg = new RegExp("(\\s|^)" + cls + "(\\s|$)");
    ele.className = ele.className.replace(reg, " ");
  }
}

/**
 * @param {string} path
 * @returns {Boolean}
 */
export function isExternal(path: string) {
  const isExternal = /^(https?:|http?:|mailto:|tel:)|\/bi\//.test(path);
  return isExternal;
}

/**
 * @param {string} path
 * @returns {Boolean}
 */
export function isOpenNewTab(path: string) {
  return true;
}

//根据已存在的键名批量赋值
export function keyToValue(obj: any, valueObj: any) {
  for (const i of Object.keys(obj)) {
    if (valueObj[i]) obj[i] = valueObj[i];
  }
}

export function valueToKey(obj: any, keyObj: any) {
  for (const i of Object.keys(obj)) {
    obj[i] = keyObj[i];
  }
}

// 获取url中的所有参数值
export function getUrlParams(url: string) {
  url = url || window.location.hash;
  const paramsObj: Record<string, any> = {};
  const regExp = /[?&]([^=&]+)(?:=([^&]+))?/g;
  let match;
  while ((match = regExp.exec(url))) {
    if (match && match.length > 0) {
      paramsObj[match[1] as string] = match[2]
        ? decodeURIComponent(match[2])
        : "";
    }
  }
  // console.log(paramsObj)
  return paramsObj;
}

// 获取url中的某个参数值
export function getUrlParamsByKey(url: string, key: string) {
  // return new Promise((resolve,reject)=>{
  //   const paramsObj = getUrlParams(url);
  //   resolve(paramsObj[key] || "");
  // })
  const paramsObj = getUrlParams(url);
  return paramsObj[key] || "";
}

// 移除url中的某个参数以及对应值
export function removeUrlParameter(url: string, key: string) {
  if (!url) return "";
  // 正则表达式，匹配参数名称后面跟随的等号和值，以及前面的问号或者和分隔符
  const pattern = new RegExp(`[?&]${key}=[^&]*`);

  // 替换掉匹配到的参数及其值
  const newUrl = url.replace(pattern, function (match) {
    // 如果匹配到的是URL的最后一部分，则直接去掉问号或者&
    return match.endsWith("&") ? match.slice(0, -1) : "";
  });

  // 如果参数是URL的第一个参数，也需要去掉前面的问号或者&
  return newUrl.replace(/^&/, "?");
}

// 时间戳转yyyy-MM-dd HH:mm:ss
export function formatDate(date1: any, type?: string): string {
  const date = new Date(date1);
  const Y = date.getFullYear() + "-";
  const M =
    (date.getMonth() + 1 < 10
      ? "0" + (date.getMonth() + 1)
      : date.getMonth() + 1) + "-";
  const D = date.getDate() < 10 ? "0" + date.getDate() : date.getDate();
  const h =
    (date.getHours() < 10 ? "0" + date.getHours() : date.getHours()) + ":";
  const m =
    (date.getMinutes() < 10 ? "0" + date.getMinutes() : date.getMinutes()) +
    ":";
  const s =
    date.getSeconds() < 10 ? "0" + date.getSeconds() : date.getSeconds();
  return type == "time" ? Y + M + D + " " + h + m + s : Y + M + D;
}
