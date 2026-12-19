# 新座シフォン：microCMS連携（v15）

## 最初の設定（1回だけ）
1. 既存の LuckLick の microCMS サービスを開く。
2. APIの作成を選ぶ。API名は「シフォン フレーバー」、エンドポイントは厳密に `chiffon`、形式は「オブジェクト形式」（1件の内容を編集する形式）。
3. APIスキーマに以下の1項目を作る。

| 項目 | 設定 |
| --- | --- |
| フィールド名 | 季節のフレーバー |
| フィールドID | seasonalFlavors |
| 種類 | テキストエリア |
| 必須 | いいえ |

4. コンテンツを開いて「シナモン」と入力し、公開する。複数ある場合は1行ずつ入力。定番のプレーンはHP側の固定表示なので入力しなくてよい。
5. 既存の GitHub Actions 用APIキーで、新しい chiffon API への GET（公開コンテンツ取得）も許可されていることを確認する。既存の news の権限は変更しない。GETのみで足りる。APIキーは既存 GitHub Secrets の MICROCMS_API_KEY をそのまま利用し、公開コードに書かない。
6. パッチをリポジトリ直下に上書きし、main へ push。もし pages.yml を独自編集していた場合は、差分を確認し Fetch chiffon menu のステップだけ統合する。

## 普段のスタッフの操作
microCMS → シフォン フレーバー → 入れ替わった名前を入力 → 公開。
例： シナモンと紅茶の2種類なら、1行目「シナモン」、2行目「紅茶」。提供する季節フレーバーがないときは空欄にする。プレーンは常に定番として表示（在庫保証ではない）。
通常は既存の30分ごとの GitHub Actions 実行とデプロイで反映する。即時反映が必要な場合は、GitHub リポジトリで Actions → Publish LuckLick → Run workflow → main から実行。スケジュールは遅延する場合がある。

## 公開側
- microCMS は公開済み内容だけ取得。APIキーはビルド環境内だけに置く。
- scripts/fetch_chiffon.py が data/chiffon-data.json を生成し、既存 Pages 公開データに含める。
- 取得失敗時もシフォン情報だけを店頭案内に戻して公開を続ける（ニュース取得失敗時の既存挙動は変更なし）。
- CMS から取得した公開更新日を日本時間で表示。品切れなどリアルタイム在庫とは連動しない。
- PCでHTMLを直接開いた場合は初期サンプル（シナモン、2026年12月19日確認）を表示する。CMSとの直接通信はしない。

## 確認
Actions の Fetch chiffon menu が成功し、公開された data/chiffon-data.json が status: published であることを確認。カフェページでプレーンとシナモンが表示されれば完了。status: unavailable の場合はエンドポイント名、公開状態、APIキーのGET権限をチェック。

公式資料:
https://document.microcms.io/content-api/get-list-contents
https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows
