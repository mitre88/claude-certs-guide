import type { Lang } from "./i18n";
import { words } from "./words";

export function primer(lang: Lang, code: string, n: number) {
  const t = words(lang);
  const lessons: Record<string, string[]> = {
    "CCAO-F": [
      t(
        "Antes de pedir un resultado, define quién lo usará, qué decisión debe tomar y qué datos faltan. Divide el trabajo cuando un error temprano pueda cambiar el resto.",
        "Describe the reader, the decision and missing evidence. Split the task when an early error would change every later step.",
        "Précisez le public, la décision et les informations manquantes. Validez chaque étape dont dépend la suivante.",
        "読者、判断、足りない資料を先に定めます。初期の誤りが後の工程に影響する場合は、段階ごとに確認します。",
      ),
      t(
        "Convierte el encargo en una lista de comprobaciones. Distingue una omisión, una afirmación sin respaldo y un formato que impide usar el resultado.",
        "Turn the brief into checks for omissions, unsupported claims and unusable formats.",
        "Transformez la consigne en contrôles des omissions, des affirmations sans preuve et du format.",
        "依頼内容から、抜け漏れ、根拠のない主張、形式上の問題を検出する確認項目を作ります。",
      ),
      t(
        "Una consulta de inventario necesita datos recientes. Un informe complejo necesita razonamiento. Identifica el recurso que limita la tarea antes de elegir modelo o herramienta.",
        "Inventory needs fresh data. Complex reports need reasoning. Identify the binding constraint before choosing a model or tool.",
        "Un inventaire exige des données récentes. Un rapport complexe demande du raisonnement. Identifiez la contrainte décisive.",
        "在庫確認には最新データ、複雑な報告には推論が必要です。制約に合わせて機能を選びます。",
      ),
      t(
        "Traza el recorrido desde la fuente hasta la entrega. Decide dónde validar, quién responde por cada paso y qué conviene convertir en un procedimiento reutilizable.",
        "Map the path from source to delivery, assigning checks, ownership and reusable procedures.",
        "Suivez les données jusqu’à la livraison. Affectez les contrôles, les responsabilités et les procédures réutilisables.",
        "情報源から納品までの経路に、検証、責任者、再利用する手順を配置します。",
      ),
      t(
        "Distingue las instrucciones estables de un proyecto, los datos que cambian y las excepciones de una conversación. Revisa cada capa por separado cuando cambie la calidad.",
        "Separate stable instructions, changing knowledge and one-off exceptions. Investigate them independently when quality shifts.",
        "Séparez les consignes durables, les données évolutives et les exceptions ponctuelles avant de rechercher une régression.",
        "常設の指示、変化する知識、一時的な例外を切り分けて品質変化を調べます。",
      ),
      t(
        "Evalúa primero el impacto, los permisos y los datos mínimos. Una acción irreversible exige más controles que un borrador interno.",
        "Assess impact, authorization and minimum data first. Irreversible decisions require stronger controls than internal drafts.",
        "Évaluez l’impact, les autorisations et les données minimales avant toute action irréversible.",
        "影響、権限、必要最小限のデータを確認し、取り消せない操作にはより強い制御を設けます。",
      ),
    ],
    "CCDV-F": [
      t(
        "Representa cada turno con una entrada, una decisión y una condición de salida. Deja al agente explorar lo desconocido y controla los pasos obligatorios desde el programa.",
        "Model inputs, decisions and termination. Use code to enforce required steps and agents to explore open questions.",
        "Définissez les entrées, les décisions et la fin de boucle. Imposez les étapes obligatoires dans le code.",
        "入力、判断、終了条件を定め、必須の手順はコードで保証します。",
      ),
      t(
        "Reconstruye una llamada desde el historial hasta la respuesta. Identifica quién conserva el estado, cómo se enlaza cada resultado y cuándo es seguro reintentar.",
        "Trace a request from history to response. Identify state ownership, result matching and safe retries.",
        "Suivez la requête de l’historique à la réponse et déterminez quand la relancer.",
        "履歴から応答までを追跡し、状態管理、結果の対応付け、安全な再試行を学びます。",
      ),
      t(
        "Ajusta la autonomía de Claude Code al alcance del cambio. Decide qué compartir con el equipo, qué automatizar con Skills y qué limitar mediante permisos.",
        "Match Claude Code autonomy to scope. Separate team conventions, reusable Skills and enforced permissions.",
        "Adaptez l’autonomie de Claude Code à la tâche. Distinguez conventions, Skills et autorisations.",
        "変更範囲に合わせて、Claude Code のチーム設定、スキル、権限を使い分けます。",
      ),
      t(
        "Define un fallo observable antes de medir. Congela las entradas y cambia una sola etapa para distinguir problemas de recuperación, generación y validación.",
        "Define an observable failure. Freeze inputs and vary one stage at a time to isolate retrieval, generation or validation.",
        "Définissez un échec observable et modifiez une étape à la fois, à entrées constantes.",
        "再現可能な失敗を定義し、入力を固定して一段階ずつ原因を特定します。",
      ),
      t(
        "Compara modelos con la misma carga de trabajo. Mide costo por tarea aceptada, latencia, límites de generación y oportunidades de caché o lotes.",
        "Compare models on identical tasks. Measure unit cost, latency, output limits and cache or batch opportunities.",
        "Comparez les modèles sur les mêmes tâches. Mesurez coût, latence, limites et potentiel du cache.",
        "同じ課題でモデルを比較し、費用、遅延、出力制限、キャッシュやバッチの効果を測ります。",
      ),
      t(
        "Diseña qué información conservar y qué hacer cuando falte evidencia. Valida por separado el formato de salida, las reglas del negocio y las fuentes.",
        "Plan for missing evidence. Validate output shape, business constraints and source support separately.",
        "Prévoyez les preuves manquantes. Contrôlez séparément la structure, les règles métier et les sources.",
        "証拠が不足する場合を想定し、形式、業務規則、根拠を別々に確認します。",
      ),
      t(
        "Sigue un dato desde la entrada hasta el efecto externo. Protege las credenciales y comprueba cada permiso fuera del modelo.",
        "Follow data from input to external effect. Protect credentials and check permissions outside the model.",
        "Suivez les données jusqu’à l’action. Protégez les secrets et vérifiez les droits hors du modèle.",
        "入力から外部操作までを追い、認証情報を保護し、モデルの外で権限を確認します。",
      ),
      t(
        "Un buen contrato explica cuándo elegir una herramienta, qué acepta y cómo devuelve errores. En MCP distingue herramientas, recursos y plantillas de prompts.",
        "A tool contract states when to use it, inputs and error semantics. Distinguish MCP tools, resources and prompts.",
        "Un contrat précise quand utiliser l’outil, ses entrées et ses erreurs. Distinguez outils, ressources et prompts MCP.",
        "ツールの用途、入力、エラーを定義し、MCP のツール、リソース、プロンプトを区別します。",
      ),
    ],
    "CCDV-P": [
      t(
        "Piensa en un agente que tarda horas y cambia de versión durante el proceso. Diseña qué persiste, qué vuelve a leerse y quién puede autorizar una acción al reanudar.",
        "Design for an agent interrupted across releases. Decide what persists, what must be reread and who authorizes a resumed action.",
        "Concevez un agent interrompu entre deux versions. Déterminez les données persistantes, les lectures à refaire et les autorisations à renouveler.",
        "長時間稼働するエージェントが更新中に中断された場合を考え、保存、再読込、再承認の境界を設計します。",
      ),
      t(
        "La fiabilidad empieza por clasificar el fallo. Distingue sobrecarga, rechazo, contrato incompatible y evidencia ausente. Cada uno necesita una respuesta operativa distinta.",
        "Separate overload, refusal, contract drift and missing evidence. Each has a distinct operational remedy.",
        "Distinguez surcharge, refus, rupture de contrat et absence de preuve pour choisir la bonne réponse opérationnelle.",
        "過負荷、拒否、仕様変更、根拠不足を分類し、それぞれ異なる復旧策を選びます。",
      ),
      t(
        "Une cada petición con sus llamadas y resultados sin almacenar contenido sensible. Un indicador de servicio mide la experiencia. El objetivo fija el nivel aceptable durante un periodo.",
        "Connect requests to tools without retaining private content. Define user-facing indicators and set objectives over a time window.",
        "Reliez requêtes et outils sans conserver les données sensibles. Fixez une cible temporelle pour chaque indicateur côté utilisateur.",
        "機密情報を保存せずに要求とツールを関連付け、利用者視点の指標に期間と目標値を設定します。",
      ),
      t(
        "Durante un incidente separa contención y diagnóstico. Acota los usuarios afectados, vuelve a una configuración estable y usa la primera divergencia de la traza para crear una prueba.",
        "Separate containment from diagnosis. Bound impact, restore a stable configuration and turn the first trace divergence into a regression test.",
        "Limitez l’impact, restaurez une configuration stable et transformez la première divergence en test de régression.",
        "障害の封じ込めと診断を分けます。影響範囲を絞り、安定版に戻した後、最初の差異を回帰テストにします。",
      ),
      t(
        "Combina casos de referencia, revisión humana y tráfico real. Evalúa también al juez. Una mejora aparente puede proceder del orden de las respuestas o de una muestra sesgada.",
        "Combine held-out fixtures, human review and live traffic. Test the judge for position effects and the sample for bias.",
        "Combinez références, expertise humaine et trafic réel. Vérifiez les biais de position du juge et ceux de l’échantillon.",
        "保留データ、人手評価、本番データを組み合わせ、評価者の順序効果や標本の偏りも調べます。",
      ),
      t(
        "Mide el costo de completar una tarea y el tiempo hasta obtener algo útil. Un promedio bajo puede ocultar colas largas, reintentos caros o una tasa de aciertos insuficiente.",
        "Measure cost per success and time to useful output. Averages can hide long queues, expensive retries and low completion rates.",
        "Mesurez le coût par réussite et le délai utile. Les moyennes masquent attentes, reprises coûteuses et échecs.",
        "成功あたりの費用と有用な出力までの時間を測ります。平均値に隠れる待ち行列や再試行も確認します。",
      ),
      t(
        "Diseña controles de entrada, ejecución y salida. Asigna una identidad a cada carga, registra decisiones de acceso y utiliza datos sintéticos para probar fallos de aislamiento.",
        "Layer input, execution and output controls. Identify workloads, audit access and test isolation with synthetic data.",
        "Superposez les contrôles aux entrées, actions et sorties. Identifiez les charges, auditez les droits et testez avec des données fictives.",
        "入力、実行、出力の各段階に制御を置き、識別情報と監査記録を管理し、合成データで分離を検証します。",
      ),
      t(
        "Más agentes generan más cambios que revisar. Separa espacios de trabajo, mide la cola de integración y define qué ocurre cuando un trabajo programado se repite o supera su límite.",
        "More agents create more review work. Isolate worktrees, measure merge queues and bound repeated or overdue jobs.",
        "Isolez les espaces de travail, mesurez la file d’intégration et limitez les tâches répétées ou trop longues.",
        "開発環境を分離して統合待ちを測り、重複実行や時間超過時の動作を決めます。",
      ),
    ],
    "CCAR-F": [
      t(
        "Sigue el ciclo de un agente y decide quién controla el siguiente paso. Dibuja los límites entre coordinador, especialistas y herramientas antes de resolver los casos.",
        "Trace the loop and map control across coordinator, specialists and tools.",
        "Suivez la boucle et répartissez le contrôle entre coordinateur, spécialistes et outils.",
        "ループを追跡し、調整役、専門エージェント、ツールの制御範囲を整理します。",
      ),
      t(
        "Diseña herramientas fáciles de distinguir, con permisos estrechos y errores que indiquen si es posible recuperarse. Separa la configuración compartida de las credenciales.",
        "Design distinct tools with narrow permissions and actionable errors. Keep shared configuration separate from secrets.",
        "Distinguez les outils par leurs usages et limitez leurs droits. Séparez configuration et secrets.",
        "明確な役割、最小限の権限、対処可能なエラーを設計し、設定と秘密情報を分離します。",
      ),
      t(
        "Asigna cada regla al alcance correcto. Usa instrucciones para orientar el trabajo, controles para exigir políticas y pruebas para aceptar un cambio.",
        "Scope rules carefully. Use instructions for guidance, controls for policy and tests for acceptance.",
        "Délimitez les règles. Utilisez les consignes pour guider, les contrôles pour imposer et les tests pour valider.",
        "指示で作業を導き、制御で方針を守り、テストで変更を検証します。",
      ),
      t(
        "Una extracción útil requiere criterios claros, estructura y validación semántica. Practica cómo corregir los datos ambiguos y aislar una revisión independiente.",
        "Extraction needs explicit criteria, structure and semantic checks. Handle ambiguity and independent review.",
        "Une extraction fiable associe critères, structure, contrôles sémantiques et révision indépendante.",
        "抽出の基準と構造を定め、意味の検証、曖昧さへの対処、独立したレビューを行います。",
      ),
      t(
        "En una conversación extensa, conserva los hechos verificables, las incertidumbres y la procedencia. Aprende cuándo continuar, cuándo pedir ayuda y qué trasladar al revisor.",
        "Preserve facts, uncertainty and provenance. Decide when to continue, escalate and hand off evidence.",
        "Préservez les faits, l’incertitude et les sources. Décidez quand poursuivre ou transmettre le dossier.",
        "事実、不確実性、出典を保持し、継続と引き継ぎの条件を決めます。",
      ),
    ],
    "CCAR-P": [
      t(
        "Parte de una restricción del negocio. Compara diseños completos, desde la autoridad de cada participante hasta la región de despliegue y el costo de operación.",
        "Start with a business constraint. Compare full designs from delegated authority to hosting and operating cost.",
        "Partez d’une contrainte métier. Comparez délégation, hébergement et coût d’exploitation.",
        "業務上の制約を起点に、権限委譲、稼働地域、運用費用を含む設計を比較します。",
      ),
      t(
        "Distribuye un presupuesto limitado entre evidencia, instrucciones, razonamiento y respuesta. Evalúa qué parte puede ser estable y qué parte cambia con cada solicitud.",
        "Budget evidence, instructions, reasoning and response. Identify the reusable part of the context.",
        "Répartissez le budget entre preuves, consignes, raisonnement et réponse. Isolez le contexte réutilisable.",
        "根拠、指示、推論、回答に予算を配分し、再利用できる部分を特定します。",
      ),
      t(
        "Recorre una integración de extremo a extremo. Localiza el límite de capacidad y verifica que identidad, permisos y trazas sobrevivan al paso entre servicios.",
        "Trace an integration end to end. Identify bottlenecks and preserve identity, permissions and traceability across services.",
        "Identifiez la limite de capacité et préservez identité, droits et traçabilité entre services.",
        "処理能力の制約を特定し、サービス間で識別情報、権限、追跡可能性を保ちます。",
      ),
      t(
        "Traduce un requisito del negocio a una prueba repetible. Compara cambios sobre los mismos casos, analiza las regresiones por segmento y define cuándo revertir.",
        "Turn requirements into repeatable tests. Pair comparisons, inspect slices and set rollback triggers.",
        "Transformez les exigences en tests répétables. Comparez à cas constants et définissez le retour arrière.",
        "要件を再現可能なテストに変え、同一条件で比較してロールバック基準を定めます。",
      ),
      t(
        "Clasifica el riesgo por impacto y probabilidad. Para cada control anota el punto de aplicación y la evidencia que permitiría comprobar su eficacia.",
        "Rank risks by impact and likelihood. Identify where each control runs and how its effectiveness can be proven.",
        "Classez les risques par impact et probabilité. Pour chaque contrôle, indiquez son emplacement et sa preuve.",
        "影響と発生確率でリスクを評価し、各制御の実行箇所と有効性を示す証拠を定めます。",
      ),
      t(
        "Convierte las promesas en compromisos medibles y entrega a operaciones un procedimiento que pueda ejecutar sin consultar al equipo de diseño.",
        "Translate promises into measurable commitments and provide a runbook that works without its authors.",
        "Formulez des engagements mesurables et fournissez un guide exploitable sans les concepteurs.",
        "約束を測定可能な基準に変え、設計者が不在でも使える運用手順を渡します。",
      ),
      t(
        "Decide qué distribuir a todos los equipos, qué configurar en el entorno y quién se hace responsable de cada cambio aceptado.",
        "Decide what to distribute centrally, what belongs in the runtime and who owns accepted changes.",
        "Décidez quoi distribuer, quoi configurer à l’exécution et qui assume les changements validés.",
        "全体配布する機能、実行環境で設定する項目、承認後の責任者を区別します。",
      ),
    ],
  };
  return lessons[code][n - 1];
}
