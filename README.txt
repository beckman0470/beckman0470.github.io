雞爸爸生活研究室更新（尚未發布）

將「上傳至網站根目錄」內的檔案與資料夾覆蓋到 beckman0470/beckman0470.github.io 的 main 分支，保留 css/js/data/scripts/docs 目錄層級。

1. 漫畫補齊 EP01～EP20，並納入已發布 EP21；有從頭閱讀、最新一集及分季篩選。
2. 文章補入21篇，共219篇；首頁最新漫畫及最新文章依公開Vocus資料更新。新文章連回Vocus原文。
3. 手機主導覽為文章・雞窩、漫畫・鼠窩、遊戲間、更多房間，保留所有房間入口與原有視覺風格。

已驗證：JavaScript語法、內容同步重跑不重複新增、21集完整性、全部分頁、分季篩選、文章搜尋、390px手機選單展開與Escape收合、無水平溢出。
未啟用定時同步。日後更新可執行 node scripts/sync-vocus.mjs 後發布。

發布阻礙：GitHub連接器寫入403 Resource not accessible by integration；本機Git沒有可用發布憑證。
