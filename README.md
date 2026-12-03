# Command Pocket
スキル呼び出し文、ショートカット、シェルコマンドを集めて、検索・コピーするブラウザアプリです。

公開ページ：https://tetsujisugimori-coder.github.io/Command-Pocket/

## 使い方
GitHub Pagesで公開した画面を開きます。ログイン不要です。
- 種類・環境・キーワードで絞り込んでコピーできます。
- 名前・説明・本文・タグを登録、編集、削除できます。
- カードの「上部に固定」をチェックすると、現在の一覧の先頭に並びます。左側の「お気に入り」から固定した項目だけを表示できます。
- `{{PR_URL}}` のような英数字・アンダースコアの差し替え欄を本文に書くと、コピー前に値を入力できます。
- スキル6件、Git・PowerShellコマンド5件、Windows・VS Codeショートカット27件を初期サンプルとして収録しています。Windows 11の拡大鏡・レンズ、ウィンドウ整列、画面キャプチャ、仮想デスクトップなどを含みます。
- Windowsのキー操作はMicrosoftの[拡大鏡](https://support.microsoft.com/ja-jp/accessibility/windows/magnifier/keyboard-shortcuts-for-magnifier)と[Windows全般](https://support.microsoft.com/ja-jp/accessibility/windows/keyboard-shortcuts-in-windows)の説明を参照しています。
- ショートカットはキーの組み合わせを表す文字列としてコピーします。登録コマンドやスキルをこのアプリから実行する機能はありません。

## CLI用スキルの導入
[Codex-Skills](https://github.com/tetsujisugimori-coder/Codex-Skills) にある6スキルの正本へリンクしています。
- 画面の「CLIにスキルを導入」で全6件、既知スキルのカードの「導入・更新確認」で1件を選択できます。
- 「導入依頼文をコピー」を押してCodex CLIに貼り付けてください。ブラウザからPCへのインストールやスキル実行はしません。
- 依頼文は特定commitとmanifestを指定し、既存一致なら導入済み、差異があれば上書きせず更新案を報告します。
- 導入後はカードの「呼び出し文」をコピーします。Windowsへの配置とCLIでの認識は、CLI側で別々に確認してください。
- 本文中に既知スキルが1件だけ含まれるスキル項目に導入入口が付きます。独自スキルや複数候補がある項目の導入元は推測しません。
- 正本の更新時は `docs/skill-catalog.js` の参照commitを検証して更新してください。最新mainを自動取得する構成ではありません。

## 保存と移行
登録内容は、このサイトを開いているブラウザのlocalStorageに保存します。サーバーへの送信・端末間の自動同期はありません。別の端末・ブラウザへの移行には「バックアップを書き出す」「バックアップを読み込む」を使ってください。読み込みは全件置換で、確認画面があります。
旧版のブラウザ保存データは、登録内容やお気に入りを引き継いで新しい初期項目を補います。バックアップ形式は引き続き command-pocket/v1 です。
Sites版からGitHub Pages版への移動でも保存領域は変わります。Sites版で書き出してから、新しい公開版で読み込んでください。ブラウザデータを消すと登録内容も失われるため、必要に応じてバックアップしてください。プライベートブラウズでは永続保存を前提にしないでください。
公開リポジトリに含むのはプログラムと初期サンプルのみです。利用者がブラウザで登録したデータやバックアップは含みません。

## 開発・公開
依存パッケージやビルドは不要です。
```sh
python -m http.server 8000 --directory docs
node --check docs/app.js
```
ローカルでの表示先は `http://localhost:8000` です。クリップボード機能はHTTPSまたはlocalhostで利用します。許可されない環境では本文を表示して手動コピーします。
GitHub Pagesの公開元は `main` ブランチの `/docs` フォルダです。`.nojekyll` により静的ファイルとして配信します。
Google Fontsを利用し、利用できない場合は端末のフォントに切り替わります。

## 構成
- `docs/index.html` : 画面
- `docs/style.css` : レイアウト・レスポンシブ表示
- `docs/app.js` : 登録・検索・コピー・保存・バックアップ
- `docs/skill-catalog.js` : 正本カタログ・固定参照版・導入依頼文
- `docs/windows-shortcuts.js` : Windows 11の初期ショートカット
- `LOG.md` : 変更と検証の記録

## 検証コマンド
```sh
npm run check
npm test
```
Node.js標準機能のみを使用し、依存パッケージのインストールは不要です。
