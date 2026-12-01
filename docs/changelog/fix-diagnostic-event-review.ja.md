# エラーログのハードコードを検査

**機能ブランチ:** fix-diagnostic-event-review

## プルリクエストで新しいエラーログを検査

自動検査で、文章を直接記述した新しいエラーおよび致命的エラーのログを検出します。診断には安定したイベント ID と構造化されたメタデータを使用します。

## 診断ログ検査を更新

ログメッセージとロガーの別名を、それぞれのスコープ内で解決します。Git やチェックアウトの履歴が利用できない場合は、CI が比較の省略を通知し、ビルドを続行します。

## コミット

- [bd2b45b](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/bd2b45ba85ce281938a01d81bd31003705101ce0)
- [6da4d93](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/6da4d9369264ac644116884b10103b5c2881b5ae)
