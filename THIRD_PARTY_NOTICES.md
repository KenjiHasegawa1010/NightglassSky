# Third-party notices / サードパーティー出典

## English

The MIT license covers original Nightglass Sky code and documentation. The following material retains its upstream terms. These notices also apply to the data embedded in `index.html`.

### HYG Database

[HYG Database](https://github.com/astronexus/HYG-Database), Astronexus and contributors, provides the stellar catalog. The source is [HYG v4.1](https://github.com/astronexus/HYG-Database/blob/main/hyg/CURRENT/hygdata_v41.csv), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The catalog was filtered to magnitude 6.5 and brighter, with additional stars needed for constellation lines retained. Coordinates were converted to degrees and rounded, fields were selected and identifiers normalized. The adapted catalog in `data/atlas.json` and `index.html` is available under CC BY-SA 4.0. The license text is in [LICENSES/CC-BY-SA-4.0.txt](LICENSES/CC-BY-SA-4.0.txt).

### Stellarium Western sky culture

[Stellarium’s Western sky culture](https://github.com/Stellarium/stellarium-skycultures/tree/master/western) is credited to the Stellarium team. Its text and data are identified as CC BY-SA in the upstream description. Constellation lines were extracted and adapted to the catalog’s HIP identifiers. No illustrations are included. See the [upstream description and license](https://github.com/Stellarium/stellarium-skycultures/blob/master/western/description.md).

Translated constellation names are drawn from [Stellarium’s sky culture translation files](https://github.com/Stellarium/stellarium/tree/master/po/stellarium-skycultures). Relevant PO entries and their original headers are included in `data/translations/`. These excerpts retain their upstream terms and translator credits. Stellarium’s project license is [GPL version 2](https://github.com/Stellarium/stellarium/blob/master/COPYING), reproduced in [LICENSES/GPL-2.0.txt](LICENSES/GPL-2.0.txt). The editable excerpts and the name consistency script are included with the project. Consult the upstream files for any additional notices.

### Wikidata and reference material

Some Hindi constellation labels were adapted from [Wikidata](https://www.wikidata.org/) structured data under [CC0](https://www.wikidata.org/wiki/Wikidata:Licensing). Other Hindi labels use local fallbacks. The interface and calculation code reference [NASA’s reference systems overview](https://science.nasa.gov/learn/basics-of-space-flight/chapter2-2/) for context. No NASA imagery is included.

## 日本語

MIT ライセンスは Nightglass Sky 独自のコードと資料に適用します。以下の素材には元の利用条件が適用されます。生成した `index.html` の埋め込みデータも同様です。

### HYG Database

恒星カタログには Astronexus と貢献者による [HYG Database](https://github.com/astronexus/HYG-Database) を使用しています。出典は [HYG v4.1](https://github.com/astronexus/HYG-Database/blob/main/hyg/CURRENT/hygdata_v41.csv) で、[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) に従います。6.5 等級より明るい星を抽出し、星座線に必要な星も保持しました。座標を度に変換して丸め、項目を選択し、識別子を整理しました。 `data/atlas.json` と `index.html` の改変カタログは CC BY-SA 4.0 で提供します。本文は [LICENSES/CC-BY-SA-4.0.txt](LICENSES/CC-BY-SA-4.0.txt) にあります。

### Stellarium の西洋星座文化

[Stellarium の Western sky culture](https://github.com/Stellarium/stellarium-skycultures/tree/master/western) は Stellarium チームによるものです。元の説明ではテキストとデータを CC BY-SA としています。星座線を抽出し、カタログの HIP 識別子に合わせました。イラストは含みません。[元の説明とライセンス](https://github.com/Stellarium/stellarium-skycultures/blob/master/western/description.md)を参照してください。

翻訳された星座名は [Stellarium の翻訳ファイル](https://github.com/Stellarium/stellarium/tree/master/po/stellarium-skycultures)に由来します。必要な PO 項目と元のヘッダーを `data/translations/` に収録しています。翻訳抜粋には元の利用条件と翻訳者表示を維持しています。Stellarium のプロジェクトライセンスは [GPL version 2](https://github.com/Stellarium/stellarium/blob/master/COPYING) です。本文は [LICENSES/GPL-2.0.txt](LICENSES/GPL-2.0.txt) にあります。編集可能な抜粋と名称の整合性確認スクリプトを同梱しています。追加の表示事項は元ファイルも確認してください。

### Wikidata と参考資料

一部のヒンディー語星座名は [Wikidata](https://www.wikidata.org/) の構造化データを [CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) に基づいて利用しています。他のヒンディー語名には独自の代替表記を使用しています。座標系の参考資料として [NASA の解説](https://science.nasa.gov/learn/basics-of-space-flight/chapter2-2/)を参照しています。NASA の画像は含みません。
