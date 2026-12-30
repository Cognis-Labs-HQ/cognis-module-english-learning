# 技術情報

英語パックは、Study の公開プロバイダーを通じて教材、辞書補完、筆順パターン、録音を提供します。

## インターフェース

`bootstrapModule(ctx)` は `transformationModel: "generated"`、`ingestContentPack`、`registerLookupProvider`、`deleteContentPack` を持つ `study:library:provider` と、`study:audio:provider` を必要とします。内容とメディアの検索を登録して `data/library/` を取り込み、`study:language:en` を公開します。言語の記述子にはパックと初期デッキが含まれ、画面遷移、権限確認、学習画面は Cognis が所有します。

管理者用の `GET`、`PUT`、`DELETE /api/v1/modules/study-language-en/config` は、モジュールの読み取り・保存・削除フローを実行します。PUT の `voiceId` は文字列で、空なら上書き設定を解除し、値があれば英数字・アンダースコア・ハイフンの1〜128文字とします。リクエスト本文は2048バイトまでです。無効状態用の API 入口は宣言していません。

起動時に `system:contracts` を通じてバージョン 1 の `study-language-en:gamePack` を公開し、オプションのゲーム一覧と全体検索に表示します。`data/games.json` の `source.set` と `source.rule` で公開用の変形グループと規則を選択します。パックの取り込み後、`study:library:provider.resolvePracticeForms("english", records)` に付属単語を渡して正規の生成変形を取得します。ゲームプロバイダーは結果から公開対象の変形グループと直接の規則を選ぶだけで、フラグ、例外形や接尾辞の処理を解釈しません。この解決機能がない場合は独立した港のなぞなぞのみを公開します。問題と答えを直接記載するのもこのなぞなぞだけです。公開・ライブラリのゲーム名（絞り込み用のタイトルも含む）はモジュールの XML 言語リソースから名前空間付きキーを解決し、各言語のタイトルとして送信します。英語以外のキーが存在しないか空であれば英語で補い、英語もない場合は明示的に解決エラーとします。

ライブラリプロバイダーが `readPracticeContent` を提供する場合、起動時に `read(actor)` を持つバージョン 1 の `study-language-en:gameSource` も公開します。`study-language-en:readLibraryGames` は `readContent` と `buildGames` のステージを実行します。ライブラリは認証済みの実行者と英語スキーマ ID を受け取り、公開・個人・クラスのコンテンツへのアクセス権を確認して正規の項目と解決済みの変形を返します。生データはキャッシュしません。`data/library-games.json` は語形、登録済みの変形単語参照から作成する穴埋め問題、定義参照から取得する単語・文の意味、IPA によるつづり練習、実際の訳文をヒントとする文の並べ替えを選びます。穴埋めは解決済みの語形が単語全体として一か所だけ現れる場合に作成します。不足・曖昧・不適切な問題は除外し、異なる問題と答えが 2 組以上ある場合にデッキを表示します。「自分・クラス」は個人と閲覧可能なクラスのカードを使い、参照先の定義は公開カードでも構いません。統合ライブラリデッキは一つの答えに対する例文の選択時にこれらのカードを優先します。答えごとに一つの例文を選ぶ際、個人と閲覧可能な各クラスのカードを交互に選んでから公開カードを加えます。適切で重複のないすべての組を、暗黙の件数制限なしで返します。プロバイダーが返すのはゲームのメタデータと問題・答えの組のみで、選択規則、クラス ID や認可データは含みません。ゲームは開始・再開始のたびに認可済みのスナップショットをキャッシュせず取得し、ブラウザー内の XP なしの一人用練習に使用します。共有ルームとランク報酬との境界もゲームが担当し、個人・クラスのコンテンツが公開パックに含まれることはありません。ゲームやライブラリ連携の読み取り契約が利用できなくても Study は使用できます。

総合文法では一つの規則に限定せず、異なる規則群を持つ登録済みの変形単語参照を使用します。文脈語彙では未変形の単語参照も使用し、選択した言語の単語の意味と文の訳が参照先の定義に必要です。変形単語は必ず正規の解決済み語形を使用します。文の組み立てデッキは登録済み英文の正確な入力にも対応します。

ゲームはマーケットプレイスのオプション依存関係であり、有効化の必須条件ではありません。言語パックはゲームのインストール・有効化状態にかかわらず Study のプロバイダーを登録し、独自のゲーム契約を公開します。後から有効化されたゲームモジュールも言語パックを再読み込みせずに契約を検出できます。

## 設定

任意の `voiceId` は生成音声の声を選び、同梱録音の出典を変更しません。設定は `db:executor` を通じてモジュール所有の `module_study_language_en_config` テーブルに保存します。無効化や再起動後も保持し、アンインストールで消去します。スキーマ、内容マニフェスト、初期デッキ、参照資料の目録は `data/` 以下にあり、利用可能な内容は手順書に固定した件数ではなく目録で確認します。

## 動作

### 内容と関係

`data/library/schema.json` は `alphabet`, `composites`, `definitions`, `words`, `particles`, `sentences` を宣言します。レコードには安定したパック内 ID と4言語の意味があります。順序付き参照は実在するレコードを指し、構成順を維持します。UUID の解決、スキーマ検証、ACL、取り込み、書き込み、生成画面は Study が所有します。言語コード、固定のモジュール UUID、ガイド完了 ID は翻訳キーではありません。

生成形には適用可能な基本カードのフラグが必要で、ホストの変形モデルで解決します。基本の識別子と変形経路に基づく表示であり、独立したカードとして同梱しません。不明または適用不能な変形は基本形に置き換えず、拒否します。

### 録音と筆順

`data/audio/recordings.json` は目録形式2を宣言します。`data/audio/indexes/` の用途別索引が `data/audio/inventories/` のチェックサム付き分割データを参照し、読み込み時にハッシュと件数を検証します。`data/audio/unavailable.json` は同梱音声がない項目を記録します。記載された読みと変形経路で対応を調べ、変形音声がなければ基本形の録音で代用しません。文の合成には構成要素の音声を再利用します。任意の `elevenlabs-tts:synthesis` は設定済みの場合だけ使い、Study の権限確認は呼び出し側が行います。

筆順パターンは画順と文字ごとのグループを維持します。同梱メディアはホストの認可されたパック資産として配信します。無効化では検索・音声プロバイダーと静的な提供内容を解放し、起動失敗では途中の登録を取り消します。アンインストールは学習内容を保持しますが、`deleteContent` が真なら Library の `deleteContentPack` で削除します。

### 辞書と参照資料

Free Dictionary は `https://api.dictionaryapi.dev/api/v2/entries/en/` を通じて制限付きの英単語検索を補完します。要求は15秒で期限切れとなり、リダイレクトを拒否し、応答を制限・検証します。読みと定義の順序を維持して重複を除き、それぞれ最大10件にします。Open English WordNet の分割資料には出典とライセンスを保持します。永続的な検索キャッシュと更新時期は Cognis が管理し、モジュールは不変の索引だけを保持します。

### ガイドのライフサイクル

言語ガイドには明示的な学習登録が必要で、`study:libraryTutorials` を通じて登録します。対象と編集画面の寿命はホストが所有します。検出だけでは移動せず、明示的な開始で教材を開けます。ホストはアカウントと固定のガイド ID に対して完了を保存します。戻る、再開始、プロバイダー削除ではカードを送信せず、担当する画面を解放します。

## セキュリティ

パックが特権を持つ場合も Library の権限確認は有効です。検索とメディアは宣言された範囲内で解決します。辞書の出典とライセンスを結果に保持し、読みや意味が不明なら作り出しません。ログには安全なイベント情報だけを記録し、資格情報、完全な応答、私的な学習内容を含めません。

## リファレンス

以下の実装とデータが実行時の契約を定義します。共通の描画と永続化の境界はホストの手順書を参照してください。

- [bootstrap.js](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/bootstrap.js)
- [api/routes/config/index.js](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/api/routes/config/index.js)
- [api/dictionary/index.js](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/api/dictionary/index.js)
- [data/library/schema.json](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/data/library/schema.json)
- [data/audio/recordings.json](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/data/audio/recordings.json)
- [data/reference/manifest.json](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/data/reference/manifest.json)

- [ホストのモジュール・文書標準](https://github.com/Cognis-Labs-HQ/Cognis/blob/HEAD/src/docs/standard/TECHNICAL.ja.md)
