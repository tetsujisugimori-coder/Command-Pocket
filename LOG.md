# 変更記録

## 2026-10-28（日本時間）初版・GitHub Pages移行
- Sitesで作成したCommand Pocketのアプリ本体と初期サンプル12件を移行。
- Sites固有のホスティング設定・認証情報・履歴は移行対象外。
- GitHub Pages向けにdocsディレクトリと.nojekyllを用意。
- READMEに使用方法、バックアップ、保存領域の違い、公開手順を記載。
- JavaScript構文検査に成功。Sitesプレビューで検索、お気に入りの再読込み後の保持、PR URL差し替え、手動コピーへのフォールバックを確認。
- GitHub Pages公開元をmain /docsに設定。初回ビルド・配信成功: https://github.com/tetsujisugimori-coder/Command-Pocket/actions/runs/40606138599
- 公開URL: https://tetsujisugimori-coder.github.io/Command-Pocket/
- 認証情報なしのHTTP取得でindex.html・app.js・style.cssが200となり、ローカルソースとbyte一致。
- 公開版のEdge操作でPowerShell検索が2件、PR URL差し替え後のコピー成功表示とクリップボード本文の一致を確認。
- 公開画面をverification/initial-pages.jpgに保存。
- 追跡Issue: #1。今回の公開確認はデスクトップEdgeの範囲。実機iPhone Safari、登録・削除・バックアップ往復は今回未検証。

## 2026-10-28（日本時間）CLI導入元との連携（#2）
- Codex-Skillsへ既知4スキルの正本を収録。参照commitは7e86da888db5c971bc25370c7bf4282c701800f7。
- 全件・個別の導入依頼文、正本・参照版リンク、導入と呼び出しの区別を追加。
- 保存スキーマを変えず、既存保存項目にも本文から導入入口を追加。同名prefixの誤一致と複数候補を除外。
- 構文検査とNodeの5テスト成功。プレビューで以前保存したお気に入り5件と個別sync版の導入対象・固定commitを確認。
- Windows実機での新規導入と認識確認は今回の検証対象外。ブラウザ側は導入依頼文の生成・コピーまで。


## 2026-12-03（日本時間）Windows 11ショートカットと上部固定
- 拡大鏡のレンズ・倍率調整などを含むWindows 11ショートカット24件を追加。
- 既存のお気に入り状態をカードの「上部に固定」チェックに引き継ぎ、絞り込み後の一覧で固定項目を先に表示。
- Work Cloudで構文検査とNodeの5テストを実施。Chromiumで固定・解除、再読込、旧データ移行、重複防止、削除、バックアップの往復、320・390・768pxでのチェック操作を確認。
