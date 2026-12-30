# Contributing / コントリビューション

## English

Bug reports, translation corrections and focused improvements are welcome. Use the bilingual issue template for bugs and include the browser, observation date, time zone and approximate coordinates needed to reproduce the issue. Avoid posting precise home locations.

For code changes, edit files in `src/`, run `npm run build`, `npm test` and `npm run check:names`, then include the updated `index.html` in your pull request. Keep English first and Japanese last in the language menu. For new translations, update the language metadata and all interface strings together.

When changing catalog data, document its source, license and modifications in `THIRD_PARTY_NOTICES.md`. Keep upstream attribution and translation headers intact.

## 日本語

不具合報告、翻訳の修正、範囲を絞った改善を歓迎します。再現に必要なブラウザー、観測日時、タイムゾーン、おおよその座標を記載してください。自宅の正確な位置は公開しないでください。

コードは `src/` で編集し、`npm run build`、`npm test`、`npm run check:names` を実行して、更新した `index.html` をプルリクエストに含めてください。言語メニューは英語を先頭、日本語を最後にします。言語を追加するときは、言語情報と画面の全翻訳をまとめて更新してください。

星表を変更する場合は、出典、ライセンス、変更内容を `THIRD_PARTY_NOTICES.md` に記載し、元の著作者表示と翻訳ヘッダーを維持してください。
