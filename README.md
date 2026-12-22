# happy_birthday

輸入壽星的名字，產生一個專屬連結。對方打開後會先看六段會出現自己名字的生日影片，最後有六份禮物可以拆。

網站：https://timemap26-sudo.github.io/happy_birthday/

## 怎麼改

純靜態網頁，沒有後端，也不用編譯。推到 `main` 就會更新網站。

- 改影片：`shows.js` 最下面的 `SHOWS` 決定順序，每段的畫面是一個 `draw` 函式，配樂在 `media/`。
- 改禮物：改 `gifts.js` 的 `GIFTS`；籤詩在同一個檔案的 `FORTUNES`。
- 改插圖：`art.js`（蛋糕、禮物盒、彩帶都是程式畫的）。

在自己電腦上看：

```bash
python3 -m http.server 8000
```

壽星名字、信和獎品都編碼在網址 `#` 後面，不會存到伺服器。這只是編碼，不是加密，拿到連結的人都看得到內容。

## 素材來源

- 動物軍樂隊的演奏：美國海軍陸戰隊軍樂隊〈Good Morning to All〉，公眾領域，[archive.org](https://archive.org/details/GoodMorningToAllhappyBirthdayToYou)
- 歡呼與掌聲：USC Cinema「Red Library」音效，CC0，[archive.org](https://archive.org/details/Red_Library_Crowds_Applause)
- 煙火實拍：DVIDS（美國陸軍），公眾領域，[archive.org](https://archive.org/details/Fireworks_111)
- 其他編曲和所有插圖都是為這個專案製作的。生日快樂歌的旋律已屬公眾領域。
