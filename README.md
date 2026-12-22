# happy_birthday

輸入壽星的名字，產生一個專屬連結。對方打開後會先看一輪生日歌和歡呼影片，最後有六份禮物可以拆。

網站：https://timemap26-sudo.github.io/happy_birthday/

## 怎麼改

純靜態網頁，沒有後端，也不用編譯。推到 `main` 就會更新網站。

- 換影片：改 `app.js` 最上面的 `VIDEOS`，`id` 是 YouTube 網址 `v=` 後面那段。影片要允許嵌入。
- 改禮物：改 `gifts.js` 的 `GIFTS`；籤詩在同一個檔案的 `FORTUNES`。
- 改插圖：`art.js`（蛋糕、禮物盒、彩帶都是程式畫的）。

在自己電腦上看：

```bash
python3 -m http.server 8000
```

壽星名字、信和獎品都編碼在網址 `#` 後面，不會存到伺服器。這只是編碼，不是加密，拿到連結的人都看得到內容。
