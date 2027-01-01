# 小川胡志明地图

胡志明市旧 1–12 郡等城区边界（2021 年前行政区划），叠加楼盘、商场、学校、医院、健身房和米其林餐厅。

在线访问：https://xiaochuan660088.github.io/hcmc-map/

## 语言

页面支持简体中文、繁體中文和 English。可用右上角语言菜单切换，也可用 `?lang=zh-Hans`、`?lang=zh-Hant` 或 `?lang=en`。未保存过选择时，会参考浏览器语言。

## 数据文件

- `hcmc_old_districts.geojson`：线上地图加载的唯一郡区边界。修改这个文件会改变地图。
- `michelin_data.js`：米其林餐厅。
- `i18n.js` / `i18n-data.js`：三种语言的界面翻译。
- `images/malls/`：商场照片。

本地打开请用 HTTP 服务器，例如 `python3 -m http.server`，不要直接用 `file://`，否则郡区文件无法加载。

Google 道路 / 卫星 / 混合图使用非官方瓦片地址；加载失败时会改用 Esri 或 OpenStreetMap。
