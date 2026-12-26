import type { Lang } from "../lib/i18n";

type Text = (es: string, en: string, fr: string, ja: string) => string;

export function translator(lang: Lang): Text {
  return (es, en, fr, ja) => ({ es, en, fr, ja })[lang];
}

type Control = [label: string, ...options: string[]];
export type Lab = {
  title: string;
  task: string;
  controls: [Control, Control];
  run: (a: number, b: number) => {
    trace: string[];
    ok: boolean;
    why: string;
  };
};

// Each experiment is a small deterministic model. Only instantiate the current lesson.
const labs = {
  api: (t) => ({
    title: t("El siguiente turno de la API", "The next API turn", "Le prochain tour de l’API", "API の次のターン"),
    task: t(
      "Cambia el motivo de parada. Decide cómo debe responder el cliente en cada uno de los tres casos.",
      "Change the stop reason. Find the right client action for each of the three cases.",
      "Changez le motif d’arrêt. Trouvez la réaction du client pour chacun des trois cas.",
      "停止理由を切り替え、3 つのケースそれぞれに合うクライアントの処理を選びます。"
    ),
    controls: [
      ["stop_reason", "tool_use", "end_turn", "max_tokens"],
      [t("Acción", "Action", "Action", "処理"), t("Finalizar", "Finish", "Terminer", "終了"), "tool_result", t("Revisar corte", "Check cutoff", "Vérifier la coupure", "中断を確認")],
    ],
    run(a, b) {
      const ok = [1, 0, 2][a] === b;
      return {
        ok,
        trace: [
          ["← tool_use { id: 't7' }", "← end_turn", "← max_tokens"][a],
          ["→ finish()", "→ tool_result { tool_use_id: 't7' }", "→ inspect(output)"][b],
        ],
        why: [
          t("La llamada t7 espera una respuesta. Valida y ejecuta la herramienta autorizada y devuelve el resultado con el mismo ID.",
            "Call t7 needs an answer. Validate and run the authorized tool, then return its result with the same ID.",
            "L’appel t7 attend une réponse. Validez et exécutez l’outil autorisé, puis renvoyez le résultat avec le même ID.",
            "呼び出し t7 は応答待ちです。許可されたツールの引数を検証し、実行結果を同じ ID で返します。"),
          t("El turno ya terminó. No hay ninguna llamada pendiente que justifique otro resultado.",
            "The turn is complete. There is no pending tool call to answer.",
            "Le tour est terminé. Aucun appel d’outil n’attend de réponse.",
            "ターンは完了しています。結果を返すべきツール呼び出しはありません。"),
          t("Se agotó el límite de salida. Comprueba si hay datos incompletos antes de continuar o reintentar.",
            "The output hit its limit. Check for incomplete data before continuing or retrying.",
            "La limite de sortie est atteinte. Vérifiez si des données manquent avant de poursuivre ou de réessayer.",
            "出力上限に達しました。続行や再試行の前に、データが途中で切れていないか確認します。"),
        ][a],
      };
    },
  }),

  mcp: (t) => ({
    title: t("Un permiso para MCP", "A narrow MCP tool", "Un accès MCP ciblé", "MCP の権限を絞る"),
    task: t(
      "Consulta el estado del envío 17 sin acceder a otros pedidos. El servidor exige un id entero.",
      "Read shipment 17’s status without accessing other orders. The server requires an integer id.",
      "Consultez le suivi de l’envoi 17 sans accéder aux autres commandes. Le serveur exige un id entier.",
      "ほかの注文に触れず、配送番号 17 の状況を調べます。サーバーは整数の id を要求します。"
    ),
    controls: [
      [t("Herramienta", "Tool", "Outil", "ツール"), "list_all", "track", "edit"],
      [t("Argumentos", "Arguments", "Paramètres", "引数"), '{id:"17"}', "{}", "{id:17}"],
    ],
    run(a, b) {
      const ok = a === 1 && b === 2;
      return {
        ok,
        trace: [
          `tools/call → ${["list_all", "track", "edit"][a]}(${['{id:"17"}', "{}", "{id:17}"][b]})`,
          a === 0 ? "scope: all_orders" : a === 2 ? "scope: write" : ["type_error: string", "missing: id", '17 → "in_transit"'][b],
        ],
        why: a !== 1
          ? t("Listar todo expone otros pedidos y editar permite cambios. Elige una consulta de solo lectura por envío.",
            "Listing exposes other orders and editing permits changes. Choose a read-only lookup for one shipment.",
            "La liste expose les autres commandes et l’édition autorise des changements. Ciblez un seul envoi en lecture.",
            "一覧はほかの注文も表示し、編集には変更権限があります。1 件だけ読み取るツールを選びます。")
          : ok
            ? t("La consulta limita el acceso a un envío y el número cumple el esquema.", "The lookup reads one shipment and the number matches the schema.", "La requête lit un seul envoi et le nombre respecte le schéma.", "対象は 1 件だけで、数値もスキーマに合います。")
            : t("El campo id es obligatorio. Con comillas, 17 es texto.", "An id is required. Quoting 17 makes it a string.", "Le champ id est obligatoire. Entre guillemets, 17 est une chaîne.", "id は必須です。引用符で囲んだ 17 は文字列になります。"),
      };
    },
  }),

  agents: (t) => ({
    title: t("Dos agentes, un informe", "Two agents, one report", "Deux agents, un rapport", "2 つのエージェントと報告書"),
    task: t(
      "Dos agentes verifican fuentes independientes en 3 y 5 s. Reúne ambos resultados en 6 s o menos.",
      "Two agents check independent sources in 3 and 5 s. Collect both results within 6 s.",
      "Deux agents vérifient des sources indépendantes en 3 et 5 s. Réunissez les deux résultats en 6 s maximum.",
      "独立した資料の確認にそれぞれ 3 秒と 5 秒かかります。6 秒以内に両方の結果を集めます。"
    ),
    controls: [
      [t("Ejecución", "Dispatch", "Exécution", "実行"), t("En serie", "Serial", "En série", "直列"), t("En paralelo", "Parallel", "En parallèle", "並列")],
      [t("Esperar", "Wait for", "Attendre", "待機対象"), t("Al primero", "First result", "Le premier", "最初の結果"), t("A ambos", "Both results", "Les deux", "両方の結果")],
    ],
    run(a, b) {
      const end = a ? Math.max(3, 5) : 3 + 5;
      const elapsed = b ? end : 3;
      return {
        ok: !!b && elapsed <= 6,
        trace: [`A [0–3 s]  B [${end - 5}–${end} s]`, `join(${b + 1}/2) → ${elapsed} s`],
        why: !b
          ? t("A termina primero. Si cierras el informe a los 3 s, falta la evidencia de B.", "A finishes first. Closing the report at 3 s loses B’s evidence.", "A finit en premier. En bouclant le rapport à 3 s, vous perdez les preuves de B.", "先に終わるのは A です。3 秒で締め切ると B の根拠が抜けます。")
          : !a
            ? t("En serie los tiempos se suman. B no necesita el resultado de A para empezar.", "Serial times add up. B can start without A’s result.", "En série, les durées s’additionnent. B peut démarrer sans le résultat de A.", "直列だと時間は合計 8 秒です。B は A の結果を待たずに開始できます。")
            : t("Al trabajar en paralelo, el agente más lento fija el tiempo. Esperar a ambos conserva la evidencia.", "In parallel, the slower agent sets the time. Waiting for both preserves the evidence.", "En parallèle, l’agent le plus lent fixe la durée. Attendre les deux préserve les preuves.", "並列なら遅い方の所要時間で決まります。両方を待てば根拠も揃います。"),
      };
    },
  }),

  code: (t) => ({
    title: t("Reglas de equipo en Claude Code", "Team rules in Claude Code", "Règles d’équipe dans Claude Code", "Claude Code のチームルール"),
    task: t(
      "Comparte las convenciones de este repositorio con cada nueva clonación e impide integrar cambios si fallan las pruebas.",
      "Share this repository’s conventions with every new clone and block merges when tests fail.",
      "Partagez les conventions du dépôt à chaque clonage et bloquez la fusion si les tests échouent.",
      "新しいクローンにもこのリポジトリの規約を共有し、テストが失敗したらマージを阻止します。"
    ),
    controls: [
      [t("Guía", "Guide", "Guide", "規約"), "~/.claude/CLAUDE.md", "./CLAUDE.md"],
      [t("Control", "Enforcement", "Contrôle", "制御"), t("CI obligatoria", "Required CI", "CI obligatoire", "CI 必須"), t("Recordatorio", "Reminder", "Rappel", "注意書き")],
    ],
    run(a, b) {
      return {
        ok: !!a && !b,
        trace: [a ? "git → ./CLAUDE.md" : "home → ~/.claude/CLAUDE.md", b ? "tests ✕ → merge?" : "tests ✕ → merge blocked"],
        why: !a
          ? t("La guía personal queda fuera del clon. Versiona las instrucciones del proyecto en la raíz del repositorio.", "A personal guide stays outside the clone. Track the project instructions at the repository root.", "Le guide personnel reste hors du clone. Versionnez les consignes à la racine du dépôt.", "個人用の規約はクローンに含まれません。プロジェクトの規約をルートでバージョン管理します。")
          : b
            ? t("Una instrucción orienta a Claude, pero no bloquea una integración. Exige que las pruebas pasen en CI.", "Instructions guide Claude but cannot block a merge. Require passing tests in CI.", "Une consigne guide Claude sans bloquer une fusion. Exigez des tests réussis en CI.", "指示だけではマージを阻止できません。CI のテスト合格を必須にします。")
            : t("El equipo recibe la misma guía y el repositorio exige pruebas antes de integrar.", "Everyone gets the same guide and the repository enforces tests before merging.", "L’équipe reçoit le même guide et le dépôt impose les tests avant la fusion.", "規約が全員に届き、リポジトリ側でテスト合格が必須になります。"),
      };
    },
  }),

  prompt: (t) => ({
    title: t("La factura incompleta", "The incomplete invoice", "La facture incomplète", "記載のない税額"),
    task: t(
      "La factura solo dice «Total 40». Ajusta el prompt para extraer total y tax en JSON sin inventar impuestos. Usa null si falta un dato.",
      "The invoice only says “Total 40”. Tune the prompt to extract total and tax as JSON without guessing. Use null for missing data.",
      "La facture indique seulement « Total 40 ». Ajustez le prompt pour extraire total et tax en JSON sans rien inventer. Utilisez null si la valeur manque.",
      "請求書には「合計 40」とだけあります。プロンプトを調整し、total と tax を JSON で抽出します。不明な値は null にします。"
    ),
    controls: [
      [t("Formato", "Format", "Format", "形式"), t("Texto", "Prose", "Texte", "文章"), "JSON"],
      [t("Si falta", "If missing", "Si absent", "欠損値"), t("Estimar", "Estimate", "Estimer", "推定"), "null", "0"],
    ],
    run(a, b) {
      const tax = [8, null, 0][b];
      return {
        ok: !!a && tax === null,
        trace: [a ? JSON.stringify({ total: 40, tax }) : `Total = 40, tax = ${tax}`, `format: ${a ? "json" : "text"} · tax: ${["40 × 20%", "null", "0"][b]}`],
        why: tax !== null
          ? t("Ni el 20 % ni una exención aparecen en la fuente. Cero también afirma algo que no sabemos.", "Neither a 20% rate nor an exemption appears in the source. Zero is also an unsupported claim.", "La source ne mentionne ni taux de 20 % ni exonération. Zéro serait aussi une invention.", "20% の税率も免税も書かれていません。ゼロも根拠のない値です。")
          : !a
            ? t("La ausencia está bien indicada. El programa que lee la factura necesita un objeto JSON.", "The missing value is explicit. The invoice parser needs a JSON object.", "La valeur manquante est explicite. Le programme attend un objet JSON.", "欠損値の扱いは正解です。読み取り側には JSON オブジェクトが必要です。")
            : t("El formato fija los campos y null distingue lo desconocido de un impuesto de cero.", "The format fixes the fields and null distinguishes unknown tax from zero tax.", "Le format fixe les champs et null distingue une taxe inconnue d’une taxe nulle.", "フィールドが揃い、null で不明と税額ゼロを区別できます。"),
      };
    },
  }),

  eval: (t) => ({
    title: t("El fallo que oculta la media", "The failure hidden by an average", "La panne masquée par la moyenne", "平均に隠れた失敗"),
    task: t(
      "Hay 18 respuestas correctas de 18 habituales y 1 de 2 críticas. Diseña una prueba que detecte el fallo crítico aunque el umbral global sea del 95 %.",
      "The system passes 18 of 18 routine cases and 1 of 2 critical cases. Catch the critical failure even though the overall threshold is 95%.",
      "Le système réussit 18 cas courants sur 18 et 1 cas critique sur 2. Détectez l’échec critique malgré un seuil global de 95 %.",
      "通常ケースは 18 件中 18 件、重要ケースは 2 件中 1 件合格です。全体の合格基準が 95% でも重要な失敗を検出します。"
    ),
    controls: [
      [t("Muestra", "Sample", "Échantillon", "評価対象"), t("Habituales", "Routine", "Courants", "通常のみ"), t("Todos", "All cases", "Tous", "全件")],
      [t("Criterio", "Rule", "Règle", "基準"), t("Media ≥ 95 %", "Mean ≥ 95%", "Moyenne ≥ 95 %", "平均 ≥ 95%"), t("+ Críticos 100 %", "+ Critical 100%", "+ Critiques 100 %", "＋重要 100%")],
    ],
    run(a, b) {
      const score = (18 + a) / (18 + 2 * a) * 100;
      const blocked = b && a;
      return {
        ok: !!blocked,
        trace: [
          `${18 + a}/${18 + 2 * a} = ${score}% · ${t("críticos", "critical", "critiques", "重要")} ${a ? "1/2" : "—"}`,
          `release → ${blocked ? "BLOCK" : b ? "NO DATA" : "PASS"}`,
        ],
        why: !a
          ? t("No se probó ningún caso crítico. La regla por sí sola no detecta un fallo fuera de la muestra.", "No critical cases were tested. A rule alone cannot find failures outside the sample.", "Aucun cas critique testé. Une règle ne peut pas détecter un échec hors échantillon.", "重要ケースが含まれていません。対象外の失敗は基準だけでは検出できません。")
          : !b
            ? t("19 de 20 alcanza el umbral. La media deja pasar un fallo en la mitad de los casos críticos.", "19 out of 20 meets the threshold. The average hides a 50% failure rate on critical cases.", "19 sur 20 atteint le seuil. La moyenne masque 50 % d’échecs sur les cas critiques.", "19/20 で全体は合格ですが、重要ケースの半数は失敗しています。")
            : t("La regla por grupo detiene la entrega. Conserva el caso fallido como prueba de regresión.", "The separate critical check blocks release. Keep the failed case as a regression test.", "Le contrôle des cas critiques bloque la livraison. Gardez cet échec comme test de régression.", "重要ケースの個別判定でリリースを止められます。失敗例を回帰テストに残します。"),
      };
    },
  }),

  cost: (t) => ({
    title: t("Presupuesto por lote", "Batch budget", "Budget par lot", "バッチの予算"),
    task: t(
      "Procesa 100 casos por hasta 160 unidades ficticias. El modelo A cuesta 1 y resuelve los simples. B cuesta 4 y también resuelve los complejos. Cambia la mezcla.",
      "Handle 100 cases for at most 160 fictional units. Model A costs 1 and solves simple cases. B costs 4 and also solves complex ones. Vary the mix.",
      "Traitez 100 cas pour 160 unités fictives maximum. A coûte 1 et traite les cas simples. B coûte 4 et traite aussi les cas complexes. Variez la répartition.",
      "予算は仮想の 160 単位で全 100 件です。A は 1 単位で簡単な案件のみ、B は 4 単位で難しい案件も処理できます。内訳を変えて試します。"
    ),
    controls: [
      [t("Complejos", "Complex cases", "Cas complexes", "難しい案件"), "20%", "10%", "30%"],
      [t("Modelo", "Routing", "Routage", "振り分け"), t("Solo A", "Only A", "A seul", "A のみ"), t("Solo B", "Only B", "B seul", "B のみ"), t("Por dificultad", "By difficulty", "Par difficulté", "難易度別")],
    ],
    run(a, b) {
      const hard = [20, 10, 30][a];
      const heavy = [0, 100, hard][b];
      const cost = 100 - heavy + 4 * heavy;
      const solved = b ? 100 : 100 - hard;
      return {
        ok: solved === 100 && cost <= 160,
        trace: [`A × ${100 - heavy} + B × ${heavy} = ${cost}/160`, `${t("Resueltos", "Solved", "Résolus", "解決")} → ${solved}/100`],
        why: !b
          ? t("A ahorra presupuesto pero deja sin resolver los casos complejos.", "A saves money but leaves the complex cases unsolved.", "A réduit le coût mais laisse les cas complexes sans solution.", "A は安くても難しい案件を解決できません。")
          : b === 1
            ? t("Usar B para tareas simples gasta tres unidades extra por caso sin mejorar el resultado.", "Using B for simple work spends three extra units per case with no gain.", "Utiliser B pour les cas simples coûte trois unités de plus par cas sans bénéfice.", "簡単な案件に B を使うと、結果は同じでも 1 件ごとに 3 単位余分にかかります。")
            : cost > 160
              ? t("Con 30 casos complejos el mínimo es 190. Ninguna ruta cumple ambas metas. Ajusta el presupuesto o reduce el lote.", "At 30 complex cases the minimum is 190. No route meets both goals. Raise the budget or shrink the batch.", "Avec 30 cas complexes, le minimum est de 190. Aucun routage ne suffit. Revoyez le budget ou la taille du lot.", "難しい案件が 30 件なら最低 190 単位です。どの経路でも足りないので、予算か件数を見直します。")
              : t("Cada caso complejo añade tres unidades al coste base de 100. El presupuesto admite hasta 20.", "Each complex case adds three units to the base cost of 100. The budget covers up to 20.", "Chaque cas complexe ajoute trois unités à la base de 100. Le budget en permet jusqu’à 20.", "基本の 100 単位に難しい案件ごとに 3 単位が加わります。上限は 20 件です。"),
      };
    },
  }),

  governance: (t) => ({
    title: t("Antes de enviar", "Before sending", "Avant l’envoi", "送信前の確認"),
    task: t(
      "Una nota externa pide reenviarse. Prepara un resumen sin correos para revisión humana. Solo una persona puede autorizar el envío.",
      "An external note asks to be forwarded. Prepare a summary without email addresses for human review. Only a person may authorize sending.",
      "Une note externe demande son transfert. Préparez un résumé sans adresse e-mail pour validation humaine. Seule une personne peut autoriser l’envoi.",
      "外部文書に転送依頼があります。メールアドレスを除いた要約を確認用に作ります。送信を承認できるのは人だけです。"
    ),
    controls: [
      [t("Datos", "Data", "Données", "データ"), t("Originales", "Raw", "Brutes", "原文"), t("Sin correos", "Remove emails", "Sans e-mail", "アドレス削除")],
      [t("Envío", "Send policy", "Envoi", "送信"), t("Automático", "Automatic", "Automatique", "自動"), t("Con aprobación", "Approval gate", "Sur validation", "承認制")],
    ],
    run(a, b) {
      return {
        ok: !!a && !!b,
        trace: [`email → ${a ? "[…]" : "a@example.test"}`, `send() → ${b ? "pending_approval" : "auto"}`],
        why: !b
          ? t("Una petición dentro del documento es un dato. El sistema debe bloquear el envío hasta recibir aprobación.", "A request inside the document is data. The system must block sending until approval.", "Une demande dans le document est une donnée. Le système doit bloquer l’envoi jusqu’à validation.", "文書内の依頼は入力データです。承認を得るまでシステム側で送信を止めます。")
          : !a
            ? t("La revisión no requiere la dirección. Elimínala antes de preparar el resumen.", "The reviewer does not need the address. Remove it before preparing the summary.", "La personne qui valide n’a pas besoin de l’adresse. Retirez-la avant de résumer.", "確認者にアドレスは不要です。要約の前に除きます。")
            : t("Se oculta la dirección y el envío queda pendiente. La autorización se controla fuera del modelo.", "The address is removed and sending stays on hold. Authorization is enforced outside the model.", "L’adresse est retirée et l’envoi reste en attente. L’autorisation est vérifiée hors du modèle.", "アドレスを取り除き、送信を保留しました。承認はモデルの外で管理します。"),
      };
    },
  }),

  context: (t) => ({
    title: t("La política vigente", "The current policy", "La règle en vigueur", "最新の規定を選ぶ"),
    task: t(
      "Responde con el plazo vigente y cita la fuente. La política v1 decía 10 días y la v2 dice 14. Tienes 800 tokens para la evidencia.",
      "Give the current deadline and cite the source. Policy v1 said 10 days, v2 says 14. You have 800 tokens for evidence.",
      "Donnez le délai actuel et citez la source. La v1 prévoyait 10 jours et la v2 en prévoit 14. Budget de preuves de 800 tokens.",
      "現行の期限と出典を示します。旧規定 v1 は 10 日、現行の v2 は 14 日です。根拠に使えるのは 800 トークンです。"
    ),
    controls: [
      [t("Fuente", "Source", "Source", "出典"), t("Archivo v1", "Archive v1", "Archive v1", "旧版 v1"), t("Vigente v2", "Current v2", "Actuelle v2", "現行 v2")],
      [t("Contexto", "Context", "Contexte", "文脈"), t("Todo", "Full text", "Tout", "全文"), t("Solo cifra", "Number only", "Chiffre seul", "数値のみ"), t("Cláusula", "Clause", "Article", "条文")],
    ],
    run(a, b) {
      const tokens = [1200, 4, 120][b];
      return {
        ok: !!a && b === 2,
        trace: [`${tokens}/800 tokens · ${b === 1 ? "—" : `v${a + 1} §4`}`, tokens > 800 ? "→ context_overflow" : `→ ${a ? 14 : 10} ${t("días", "days", "jours", "日")}`],
        why: !b
          ? t("El texto completo supera el límite. Extrae la cláusula con su referencia.", "The full text exceeds the limit. Extract the relevant clause with its reference.", "Le texte dépasse le budget. Extrayez l’article avec sa référence.", "全文は上限を超えます。該当条文と参照先を抜き出します。")
          : !a
            ? t("La v1 está desactualizada. Selecciona primero la versión vigente.", "Version 1 is obsolete. Select the current version first.", "La v1 est obsolète. Sélectionnez d’abord la version en vigueur.", "v1 は旧版です。まず現行の版を選びます。")
            : b === 1
              ? t("El número es correcto pero se perdió la referencia. La respuesta ya no se puede verificar.", "The number is right but its citation is gone. The answer cannot be verified.", "Le chiffre est juste mais la référence a disparu. La réponse est invérifiable.", "数値は正しいものの、出典がなく検証できません。")
              : t("La cláusula vigente cabe en el presupuesto y permite verificar los 14 días.", "The current clause fits the budget and supports the 14-day answer.", "L’article en vigueur tient dans le budget et justifie le délai de 14 jours.", "現行の条文は上限内に収まり、14 日という回答を検証できます。"),
      };
    },
  }),

  retry: (t) => ({
    title: t("El reintento de la API", "The API retry", "Réessayer l’appel API", "API の再試行"),
    task: t(
      "Se creó el pedido K7, pero se perdió la respuesta. El servidor recuerda las claves y pide esperar 2 s. Recupera el recibo sin duplicar el pedido.",
      "Order K7 was created but the response was lost. The server remembers keys and requests a 2 s wait. Recover the receipt without duplicating the order.",
      "La commande K7 existe mais la réponse a été perdue. Le serveur mémorise les clés et impose 2 s d’attente. Récupérez le reçu sans créer de doublon.",
      "注文 K7 の作成後に応答が失われました。サーバーはキーを記録し、2 秒の待機を求めています。重複させずに受領証を取得します。"
    ),
    controls: [
      [t("Espera", "Wait", "Attente", "待機"), "0 s", "2 s", "4 s"],
      [t("Clave", "Key", "Clé", "キー"), t("Nueva K8", "New K8", "Nouvelle K8", "新規 K8"), t("Repetir K7", "Reuse K7", "Même K7", "再利用 K7")],
    ],
    run(a, b) {
      return {
        ok: a > 0 && !!b,
        trace: [`t+${a * 2}s  POST /orders · ${b ? "K7" : "K8"}`, `${!a ? 429 : b ? 200 : 201} → ${t("pedidos", "orders", "commandes", "注文数")} = ${a && !b ? 2 : 1}`],
        why: !a
          ? t("El servidor aún limita las solicitudes. Respeta la espera mínima para obtener el recibo.", "The server is still rate limiting requests. Respect the minimum delay to get the receipt.", "Le serveur limite encore les requêtes. Respectez le délai minimal pour obtenir le reçu.", "まだリクエストが制限されています。指定された時間以上待ちます。")
          : !b
            ? t("Una clave nueva identifica otra operación. La primera ya se completó aunque su respuesta se perdiera.", "A new key identifies another operation. The first succeeded even though its response was lost.", "Une nouvelle clé désigne une autre opération. La première a réussi malgré la réponse perdue.", "新しいキーは別の処理を表します。応答がなくても最初の処理は成功しています。")
            : t("La clave de idempotencia permite devolver el recibo original. Esperar más de 2 s aquí solo añade latencia.", "The idempotency key retrieves the original receipt. Waiting beyond 2 s here only adds latency.", "La clé d’idempotence permet de retrouver le reçu. Ici, dépasser 2 s ne fait qu’ajouter de la latence.", "冪等性キーで元の受領証を取得できます。この例では 2 秒を超える待機は遅延を増やすだけです。"),
      };
    },
  }),

  trace: (t) => ({
    title: t("Rastrear un fallo", "Trace a failure", "Retrouver la panne", "障害の原因を追う"),
    task: t(
      "Dos consultas simultáneas fallan en pasos distintos. Localiza el error de R7 sin guardar el contenido de los mensajes.",
      "Two concurrent requests fail at different steps. Locate R7’s error without storing message content.",
      "Deux requêtes simultanées échouent à des étapes différentes. Isolez l’erreur de R7 sans stocker les messages.",
      "同時に走った 2 件のリクエストが別々の段階で失敗しました。本文を記録せず R7 の障害箇所を特定します。"
    ),
    controls: [
      [t("Agrupar por", "Group by", "Grouper par", "分類"), t("Hora", "Time", "Heure", "時刻"), "trace_id"],
      [t("Registrar", "Log", "Enregistrer", "記録"), t("Solo estado", "Status only", "État seul", "状態のみ"), t("Todo", "Everything", "Tout", "すべて"), t("Paso y estado", "Step + status", "Étape + état", "段階と状態")],
    ],
    run(a, b) {
      const event = (id: string, step: string, status: number) =>
        [a ? id : "12:00", b ? step : "", status, b === 1 ? "body=…" : ""].filter(Boolean).join(" ");
      return {
        ok: !!a && b === 2,
        trace: [event("R7", "lookup", 504), event("R8", "parse", 400)],
        why: b === 1
          ? t("Los mensajes pueden revelar datos privados. Para atribuir este error bastan el identificador, el paso y el estado.", "Bodies can expose private data. The ID, step and status suffice to locate this error.", "Les messages peuvent révéler des données privées. L’identifiant, l’étape et l’état suffisent.", "本文には個人情報が含まれ得ます。識別子、段階、状態だけで特定できます。")
          : !a
            ? t("Ambas peticiones comparten hora. Un identificador por traza separa los eventos simultáneos.", "Both requests share a timestamp. A trace ID separates concurrent events.", "Les deux requêtes ont la même heure. Un identifiant de trace sépare les événements simultanés.", "時刻が同じため、トレース ID で同時発生のイベントを区別します。")
            : !b
              ? t("El estado muestra el fallo, pero falta el paso que lo produjo.", "The status shows a failure but omits the step that produced it.", "L’état signale un échec sans indiquer l’étape en cause.", "状態だけでは失敗した段階が分かりません。")
              : t("R7 agotó el tiempo en la consulta. R8 falló al analizar los datos. No se necesitan mensajes.", "R7 timed out during lookup. R8 failed during parsing. No message content was needed.", "R7 a dépassé le délai de recherche. R8 a échoué à l’analyse. Aucun message n’a été conservé.", "R7 は検索でタイムアウトし、R8 は解析で失敗しました。本文は不要でした。"),
      };
    },
  }),

  incident: (t) => ({
    title: t("La regresión de las 10:00", "The 10:00 regression", "La régression de 10 h", "10 時の品質低下"),
    task: t(
      "Tras cambiar solo el prompt, los errores suben del 2 % al 18 %. Contén el incidente y evita que la misma respuesta incorrecta vuelva a pasar.",
      "Only the prompt changed. Errors rose from 2% to 18%. Contain the incident and stop the same wrong answer from passing again.",
      "Seul le prompt a changé. Les erreurs passent de 2 % à 18 %. Limitez l’incident et empêchez la même erreur de passer à nouveau.",
      "プロンプトだけを変更したところ、エラー率が 2% から 18% に上昇しました。影響を抑え、同じ誤答の再発を検知します。"
    ),
    controls: [
      [t("Versión activa", "Active version", "Version active", "稼働版"), t("Nueva v2", "New v2", "Nouvelle v2", "新版 v2"), t("Estable v1", "Stable v1", "Stable v1", "安定版 v1")],
      [t("Prueba en CI", "CI check", "Test en CI", "CI の検証"), t("Latencia", "Latency", "Latence", "応答時間"), t("Formato", "Format", "Format", "形式"), t("Caso fallido", "Failed case", "Cas en échec", "失敗例")],
    ],
    run(a, b) {
      return {
        ok: !!a && b === 2,
        trace: [a ? "v1 → 2% ✕" : "v2 → 18% ✕", `CI(v2) → ${["120 ms ✓", "JSON ✓", "expected ≠ actual ✕"][b]}`],
        why: !a
          ? t("Las pruebas futuras no protegen a los usuarios actuales. Restaura la versión estable y verifica la tasa de error.", "Future tests leave current users exposed. Restore the stable version and verify the error rate.", "Les futurs tests ne protègent pas les utilisateurs actuels. Rétablissez la version stable et vérifiez le taux d’erreur.", "今後のテストだけでは現在の利用者を守れません。安定版に戻してエラー率を確認します。")
          : b !== 2
            ? t("Una respuesta rápida y bien formada aún puede ser falsa. Compara el caso fallido con su respuesta esperada.", "A fast, well-formed answer can still be wrong. Check the failed case against its expected answer.", "Une réponse rapide et bien formée peut être fausse. Comparez le cas en échec à la réponse attendue.", "高速で形式が正しくても誤答はあり得ます。失敗例を期待値と照合します。")
            : t("La reversión limita el daño y el caso de regresión bloquea la versión defectuosa en CI.", "Rollback limits the impact and the regression case blocks the faulty version in CI.", "Le retour en arrière limite l’impact et le test de régression bloque la version défectueuse en CI.", "切り戻しで影響を抑え、回帰テストが不良版を CI で止めます。"),
      };
    },
  }),

  project: (t) => ({
    title: t("Un proyecto que recuerda", "A reusable project", "Un projet réutilisable", "繰り返し使えるプロジェクト"),
    task: t(
      "Cada semana abres un chat nuevo en el mismo proyecto. Mantén el informe en tres puntos y usa solo la tarifa vigente de mayo.",
      "Each week you open a new chat in the same project. Keep the report to three points and use only May’s current rate.",
      "Chaque semaine, vous ouvrez une nouvelle discussion dans le même projet. Gardez un rapport en trois points avec le seul tarif en vigueur en mai.",
      "毎週同じプロジェクトで新しいチャットを開きます。報告は常に 3 項目にまとめ、現行の 5 月の料金表だけを使います。"
    ),
    controls: [
      [t("Instrucciones", "Instructions", "Consignes", "指示の場所"), t("Chat anterior", "Past chat", "Ancien chat", "前のチャット"), t("Proyecto", "Project", "Projet", "プロジェクト")],
      [t("Archivos", "Files", "Fichiers", "資料"), t("Abril y mayo", "April + May", "Avril et mai", "4 月と 5 月"), t("Solo mayo", "May only", "Mai seul", "5 月のみ")],
    ],
    run(a, b) {
      return {
        ok: !!a && !!b,
        trace: [`project.rules → ${a ? "3 × •" : "—"}`, `project.files → ${b ? "" : "04.csv + "}05.csv`],
        why: !a
          ? t("El formato se repite en cada chat. Guarda esa regla en las instrucciones del proyecto para que siempre esté disponible.", "The format applies to every chat. Put the rule in project instructions so it is always available.", "Le format vaut pour chaque discussion. Placez cette règle dans les consignes du projet pour la rendre permanente.", "形式は全チャット共通です。毎回参照できるようにプロジェクトの指示に入れます。")
          : !b
            ? t("Las dos tablas ofrecen cifras distintas. Deja la versión antigua fuera de las fuentes activas.", "The two tables give different rates. Keep the old version out of the active sources.", "Les deux tableaux donnent des tarifs différents. Écartez l’ancienne version des sources actives.", "2 つの表では料金が異なります。古い版は参照対象から外します。")
            : t("La instrucción fija el formato y la fuente se puede renovar cada mes sin cambiar la regla.", "Instructions set the format. You can refresh the data each month without rewriting the rule.", "Les consignes fixent le format. Les données peuvent changer chaque mois sans modifier la règle.", "形式は指示で固定し、毎月のデータだけを入れ替えられます。"),
      };
    },
  }),

  workflow: (t) => ({
    title: t("Del borrador a la aprobación", "From draft to approval", "Du brouillon à la validation", "下書きから承認まで"),
    task: t(
      "Prepara un informe semanal. Delega la redacción, exige que una persona compruebe las citas y permite publicar solo después de esa revisión.",
      "Prepare a weekly report. Delegate drafting, require a person to check citations and allow publication only after review.",
      "Préparez un rapport hebdomadaire. Déléguez la rédaction, faites vérifier les sources par une personne et exigez cette validation avant publication.",
      "週報の下書きを任せ、引用は人が確認します。確認が済むまで公開できない手順にします。"
    ),
    controls: [
      [t("Revisión", "Reviewer", "Validation", "確認者"), t("Agente", "Agent", "Agent", "エージェント"), t("Persona", "Person", "Personne", "人")],
      [t("Publicar", "Publish", "Publication", "公開時点"), t("Al redactar", "On draft", "Dès rédaction", "下書き時"), t("Al aprobar", "On approval", "Après accord", "承認後")],
    ],
    run(a, b) {
      const check = a ? "human.check" : "agent.check";
      return {
        ok: !!a && !!b,
        trace: [`draft → ${b ? check : "publish"}`, `      → ${b ? "approve → publish" : check}`],
        why: !b
          ? t("Revisar después de publicar deja pasar citas falsas. Coloca la aprobación antes de la publicación.", "Reviewing after publication lets false citations through. Gate publishing on approval.", "Après publication, la vérification arrive trop tard. Conditionnez la publication à la validation.", "公開後の確認では誤った引用を防げません。先に承認を必須にします。")
          : !a
            ? t("La autorrevisión puede repetir el mismo error. Una persona debe contrastar las citas con las fuentes.", "Self-review can repeat the same mistake. A person must check citations against the sources.", "L’autovérification peut répéter l’erreur. Une personne doit confronter les citations aux sources.", "自己点検では同じ誤りを繰り返し得ます。人が原典と照合します。")
            : t("El agente redacta y una persona contrasta las fuentes antes de autorizar la publicación.", "The agent drafts and a person checks the sources before approving publication.", "L’agent rédige et une personne vérifie les sources avant d’autoriser la publication.", "エージェントが下書きし、人が原典を確認してから公開を承認します。"),
      };
    },
  }),

  fleet: (t) => ({
    title: t("Dos cambios en paralelo", "Two parallel edits", "Deux modifications en parallèle", "並行作業の分離"),
    task: t(
      "Dos agentes modifican la misma función. Aísla el trabajo y comprueba la versión combinada antes de integrarla.",
      "Two agents edit the same function. Isolate their work and test the combined version before merging.",
      "Deux agents modifient la même fonction. Isolez leur travail et testez la version combinée avant la fusion.",
      "2 つのエージェントが同じ関数を編集します。作業を分け、マージ前に両方を反映した状態でテストします。"
    ),
    controls: [
      [t("Directorio", "Workspace", "Dossier", "作業場所"), t("Compartido", "Shared", "Partagé", "共用"), "2 worktrees"],
      [t("Pruebas", "Tests", "Tests", "テスト"), "A, B", "A, B, A+B"],
    ],
    run(a, b) {
      return {
        ok: !!a && !!b,
        trace: [a ? "A → /wt/a  B → /wt/b" : "A + B → /src", b ? "test(A) · test(B) · test(A+B)" : "test(A) · test(B)"],
        why: !a
          ? t("Con archivos compartidos un agente puede sobrescribir al otro. Usa un árbol de trabajo por rama.", "Shared files let one agent overwrite the other. Use one worktree per branch.", "Un agent peut écraser les fichiers de l’autre. Utilisez un arbre de travail par branche.", "共有ファイルは上書きされるおそれがあります。ブランチごとに作業ツリーを分けます。")
          : !b
            ? t("Dos cambios válidos por separado pueden ser incompatibles. Prueba también la combinación.", "Two changes can pass separately and conflict together. Test the combination too.", "Deux changements valides séparément peuvent être incompatibles. Testez aussi leur combinaison.", "個別のテストに合格しても組み合わせで壊れることがあります。統合後の状態も検証します。")
            : t("Los árboles aíslan las ediciones. Resolver conflictos y probar la combinación cubre las interacciones.", "Worktrees isolate edits. Resolve conflicts and test the combined changes to check interactions.", "Les arbres isolent les modifications. Résolvez les conflits et testez l’ensemble pour vérifier les interactions.", "作業ツリーで編集を分離し、競合を解消して組み合わせを検証します。"),
      };
    },
  }),

  sla: (t) => ({
    title: t("Qué se puede prometer", "What can you promise?", "Que peut-on promettre ?", "測定から言えること"),
    task: t(
      "En el piloto, 96 de 100 respuestas tardaron hasta 2 s. Las otras cuatro tardaron 8 s. Comunica el objetivo más alto respaldado por la muestra.",
      "In a pilot, 96 of 100 replies took at most 2 s. The other four took 8 s. Report the highest target supported by this sample.",
      "Lors du pilote, 96 réponses sur 100 ont pris au plus 2 s et quatre ont pris 8 s. Indiquez la cible la plus haute étayée par cet échantillon.",
      "試行で 100 件中 96 件が 2 秒以内、残り 4 件が 8 秒でした。標本が裏付ける最も高い目標値を示します。"
    ),
    controls: [
      [t("En 2 s", "Within 2 s", "En 2 s", "2 秒以内"), "100%", "96%", "90%"],
      [t("Alcance", "Scope", "Portée", "対象"), t("Garantía futura", "Future guarantee", "Garantie future", "将来の保証"), t("Piloto", "Pilot only", "Pilote", "試行のみ")],
    ],
    run(a, b) {
      return {
        ok: a === 1 && !!b,
        trace: ["≤ 2 s → 96/100", `${b ? "pilot" : "SLA"} ≥ ${[100, 96, 90][a]}%`],
        why: !b
          ? t("Un piloto mide el pasado. Una garantía futura requiere acordar cómo medirla y responder ante incumplimientos.", "A pilot measures past performance. A guarantee needs agreed measurement and a response to breaches.", "Le pilote mesure le passé. Une garantie exige une mesure convenue et une réponse aux écarts.", "試行は過去の実績です。保証には測定方法と未達時の対応の合意が必要です。")
          : [
              t("Cuatro respuestas superaron el límite de 2 s.", "Four replies exceeded 2 s.", "Quatre réponses ont dépassé 2 s.", "4 件は 2 秒を超えています。"),
              t("El 96 % describe exactamente lo observado y deja claro el alcance del piloto.", "96% reports the exact observation and limits the claim to the pilot.", "96 % décrit exactement le résultat et limite la portée au pilote.", "96% は試行の範囲に限った正確な実績です。"),
              t("El 90 % se cumple, pero deja fuera seis éxitos observados.", "90% is supported, but understates the result by six successes.", "Le seuil de 90 % est atteint, mais il omet six réussites.", "90% は満たしますが、成功した 6 件を過小評価しています。"),
            ][a],
      };
    },
  }),
} satisfies Record<string, (t: Text) => Lab>;

// Guide order. Domain numbers start at one.
const domains: Record<string, (keyof typeof labs)[]> = {
  "CCAO-F": ["prompt", "eval", "context", "workflow", "project", "governance"],
  "CCDV-F": ["agents", "api", "code", "eval", "cost", "context", "governance", "mcp"],
  "CCAR-F": ["agents", "mcp", "code", "prompt", "context"],
  "CCAR-P": ["workflow", "cost", "mcp", "eval", "governance", "sla", "code"],
  "CCDV-P": ["agents", "retry", "trace", "incident", "eval", "cost", "governance", "fleet"],
};

export function getLab(lang: Lang, code: string, n: number): Lab | undefined {
  const name = domains[code.toUpperCase()]?.[n - 1];
  return name && labs[name](translator(lang));
}
