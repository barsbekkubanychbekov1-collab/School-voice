import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { analyzeEntry } from "@/lib/moderation";

const PUBLIC_ENTITIES = {
  suggestion: "Suggestion",
  problem: "Problem",
  voice: "FreeVoice",
};

const RATE_WINDOW_MIN = 10;
const RATE_MAX = 6;

function isStaffUser(user) {
  return !!user && (user.role === "admin" || user.staff_role === "moderator" || user.staff_role === "admin");
}

function isAdminUser(user) {
  return !!user && user.role === "admin";
}

function deny(message) {
  return Object.assign(new Error(message), { status: 403 });
}

function assertStaff(user) {
  if (!isStaffUser(user)) throw deny("Недостаточно прав для этого действия");
}

function assertAdmin(user) {
  if (!isAdminUser(user)) throw deny("Действие доступно только администратору");
}

async function recentSubmissions(base44, userId) {
  const since = Date.now() - RATE_WINDOW_MIN * 60 * 1000;
  const names = ["Suggestion", "Problem", "FreeVoice", "Comment", "ConfidentialReport"];
  const pages = await Promise.all(
    names.map((name) => base44.entities[name].filter({ created_by_id: userId }, { sort: "-created_date", limit: 12 })),
  );
  return pages
    .flatMap((page) => page.items ?? [])
    .filter((record) => new Date(record.created_date).getTime() >= since).length;
}

/* ------------------------------------------------------------------ */
/* Публикация сообщений с серверной проверкой                          */
/* ------------------------------------------------------------------ */

const entrySchema = z.object({
  kind: z.enum(["suggestion", "problem", "voice", "comment", "confidential"]),
  title: z.string().max(160).default(""),
  body: z.string().min(2).max(4000),
  category: z.string().max(40).default("other"),
  topic: z.string().max(40).default("change"),
  contact: z.string().max(160).default(""),
  anonymous: z.boolean().default(true),
  urgent: z.boolean().default(false),
  targetType: z.enum(["suggestion", "problem", "voice"]).optional(),
  targetId: z.string().max(80).optional(),
});

export const submitEntry = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(entrySchema)
  .handler(async ({ data, context }) => {
    const { user } = context;
    const base44 = context.getBase44();
    const service = base44.asServiceRole;
    const authorName = data.anonymous
      ? "Анонимный голос"
      : user.display_name || user.full_name || "Ученик";

    if ((await recentSubmissions(base44, user.id)) >= RATE_MAX) {
      return {
        action: "rate_limited",
        issues: [
          {
            level: 0,
            title: "Слишком много сообщений подряд",
            detail: `Подожди ${RATE_WINDOW_MIN} минут и отправь снова. Это защита от спама.`,
          },
        ],
      };
    }

    // Премодерации нет: всё публикуется сразу. Заголовок и тело проверяем только
    // на угрозы (уходят сотруднику) и на контакты (скрываются из текста).
    const bodyAnalysis = analyzeEntry(data.body);
    const headerAnalysis = analyzeEntry(data.title);
    const analysis = {
      action:
        bodyAnalysis.action === "confidential" || headerAnalysis.action === "confidential"
          ? "confidential"
          : "publish",
      danger: bodyAnalysis.action === "confidential" || headerAnalysis.action === "confidential",
      issues: bodyAnalysis.issues,
      masked: bodyAnalysis.masked,
      maskedTitle: headerAnalysis.masked,
      contacts_masked: bodyAnalysis.masked !== data.body || headerAnalysis.masked !== data.title,
    };

    if (data.kind === "confidential") {
      const created = await base44.entities.ConfidentialReport.create({
        category: data.category,
        description: data.body,
        urgency: data.urgent || analysis.danger ? "urgent" : "standard",
        status: "new",
        contact: data.contact,
      });
      return {
        action: "confidential",
        issues: analysis.issues,
        record: { id: created.id, urgency: created.urgency },
      };
    }

    if (data.kind === "comment") {
      if (!data.targetType || !data.targetId) {
        throw Object.assign(new Error("Не указано, к какому сообщению комментарий"), { status: 400 });
      }
      const entityName = PUBLIC_ENTITIES[data.targetType];
      if (analysis.action === "confidential") {
        const report = await base44.entities.ConfidentialReport.create({
          category: "other",
          description: data.body,
          urgency: "urgent",
          status: "new",
          contact: "",
        });
        return { action: "confidential", issues: analysis.issues, record: { id: report.id } };
      }
      const target = await base44.entities[entityName].get(data.targetId);
      if (!target) throw Object.assign(new Error("Сообщение не найдено"), { status: 404 });
      const comment = await base44.entities.Comment.create({
        target_type: data.targetType,
        target_id: data.targetId,
        body: analysis.masked,
        author_name: authorName,
        anonymous: data.anonymous,
        published: true,
      });
      await service.entities[entityName].update(target.id, {
        comments_count: (target.comments_count || 0) + 1,
      });
      return {
        action: "published",
        issues: [],
        contacts_masked: analysis.contacts_masked,
        record: { id: comment.id },
      };
    }

    if (analysis.action === "confidential") {
      const report = await base44.entities.ConfidentialReport.create({
        category: data.category,
        description: data.body,
        urgency: "urgent",
        status: "new",
        contact: "",
      });
      return { action: "confidential", issues: analysis.issues, record: { id: report.id } };
    }

    const entityName = PUBLIC_ENTITIES[data.kind];
    const payload = {
      published: true,
      needs_review: false,
      anonymous: data.anonymous,
      author_name: authorName,
      likes: 0,
      comments_count: 0,
    };

    const title = analysis.maskedTitle || analysis.masked.slice(0, 70);

    if (data.kind === "suggestion") {
      Object.assign(payload, {
        title: title || analysis.masked.slice(0, 70),
        body: analysis.masked,
        category: data.category,
        status: "new",
      });
    } else if (data.kind === "problem") {
      Object.assign(payload, {
        title: title || analysis.masked.slice(0, 70),
        body: analysis.masked,
        category: data.category,
        status: "new",
      });
    } else if (data.kind === "voice") {
      Object.assign(payload, { topic: data.topic, message: analysis.masked });
    }

    const created = await base44.entities[entityName].create(payload);
    return {
      action: "published",
      issues: [],
      contacts_masked: analysis.contacts_masked,
      record: { id: created.id },
    };
  });

/* ------------------------------------------------------------------ */
/* Лайки                                                              */
/* ------------------------------------------------------------------ */

export const toggleLike = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ targetType: z.enum(["suggestion", "problem", "voice"]), targetId: z.string().max(80) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const service = base44.asServiceRole;
    const entityName = PUBLIC_ENTITIES[data.targetType];

    const existing = await base44.entities.Reaction.filter(
      { target_type: data.targetType, target_id: data.targetId },
      { limit: 1 },
    );
    const mine = existing.items ?? [];
    const target = await service.entities[entityName].get(data.targetId);
    if (!target) throw Object.assign(new Error("Сообщение не найдено"), { status: 404 });

    if (mine.length) {
      await base44.entities.Reaction.delete(mine[0].id);
      const likes = Math.max(0, (target.likes || 0) - 1);
      await service.entities[entityName].update(target.id, { likes });
      return { liked: false, likes };
    }

    await base44.entities.Reaction.create({ target_type: data.targetType, target_id: data.targetId });
    const likes = (target.likes || 0) + 1;
    await service.entities[entityName].update(target.id, { likes });
    return { liked: true, likes };
  });

/* ------------------------------------------------------------------ */
/* Модерация и панель сотрудников                                      */
/* ------------------------------------------------------------------ */

export const setEntryStatus = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      entity: z.enum(["Suggestion", "Problem", "ConfidentialReport"]),
      id: z.string().max(80),
      status: z.enum(["new", "review", "clarify", "accepted", "in_progress", "resolved", "closed"]),
      reply: z.string().max(2000).default(""),
      publish: z.boolean().optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    assertStaff(context.user);
    if (data.entity === "ConfidentialReport") assertAdmin(context.user);

    const service = context.getBase44().asServiceRole;
    const target = await service.entities[data.entity].get(data.id);
    const patch = { status: data.status };
    if (data.reply) patch.staff_reply = data.reply;
    if (typeof data.publish === "boolean") {
      patch.published = data.publish;
      patch.needs_review = false;
    }
    const updated = await service.entities[data.entity].update(data.id, patch);
    await service.entities.ModerationLog.create({
      action: "status_change",
      target_type: data.entity,
      target_id: data.id,
      actor_name: context.user.full_name || context.user.email || "Сотрудник",
      note: `Статус: ${data.status}${data.publish ? " · опубликовано" : ""}`,
      status: data.status,
    });

    // Ученик получает уведомление, когда школа отвечает на его сообщение.
    if (data.reply && target?.created_by_id) {
      const confidential = data.entity === "ConfidentialReport";
      await service.entities.Notification.create({
        user_id: target.created_by_id,
        title: confidential ? "Ответ на твоё обращение" : "Школа ответила на твоё сообщение",
        body: data.reply.slice(0, 500),
        kind: confidential ? "confidential_reply" : "entry_reply",
        target_type: confidential ? "confidential" : data.entity === "Problem" ? "problem" : "suggestion",
        target_id: data.id,
        entry_title: (target.title || target.description || "").slice(0, 120),
        read: false,
      });
    }

    return { ok: true, status: updated?.status ?? data.status };
  });

export const listStaffQueue = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertStaff(context.user);
    const service = context.getBase44().asServiceRole;
    const admin = isAdminUser(context.user);

    const reportsPage = admin
      ? await service.entities.ConfidentialReport.list({ sort: "-created_date", limit: 60 })
      : { items: [] };
    const hiddenPages = await Promise.all(
      ["Suggestion", "Problem", "FreeVoice"].map(async (name) => {
        const page = await service.entities[name].filter({ published: false }, { sort: "-created_date", limit: 20 });
        return (page.items ?? []).map((item) => ({ ...item, _entity: name }));
      }),
    );
    const logPage = await service.entities.ModerationLog.list({ sort: "-created_date", limit: 40 });

    const reports = (reportsPage.items ?? []).map(({ created_by_id, created_by, ...rest }) => rest);

    return {
      reports,
      hidden: hiddenPages.flat(),
      logs: (logPage.items ?? []).map(({ created_by_id, created_by, ...rest }) => rest),
      isAdmin: admin,
    };
  });

/* ------------------------------------------------------------------ */
/* Опросы                                                             */
/* ------------------------------------------------------------------ */

export const votePoll = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ pollId: z.string().max(80), optionId: z.string().max(80) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const service = base44.asServiceRole;
    const poll = await service.entities.Poll.get(data.pollId);
    if (!poll) throw Object.assign(new Error("Опрос не найден"), { status: 404 });
    if (poll.status !== "open") return { alreadyVoted: false, closed: true };

    const existing = await base44.entities.PollVote.filter({ poll_id: poll.id }, { limit: 1 });
    if ((existing.items ?? []).length) return { alreadyVoted: true };

    const options = Array.isArray(poll.options) ? poll.options : [];
    if (!options.some((option) => option.id === data.optionId)) {
      throw Object.assign(new Error("Вариант ответа не найден"), { status: 400 });
    }

    await base44.entities.PollVote.create({ poll_id: poll.id, option_id: data.optionId });
    const nextOptions = options.map((option) =>
      option.id === data.optionId ? { ...option, votes: (option.votes || 0) + 1 } : option,
    );
    const total = (poll.total_votes || 0) + 1;
    await service.entities.Poll.update(poll.id, { options: nextOptions, total_votes: total });
    return { alreadyVoted: false, options: nextOptions, total_votes: total };
  });

export const createPoll = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      question: z.string().min(5).max(180),
      description: z.string().max(500).default(""),
      options: z.array(z.string().min(1).max(120)).min(2).max(6),
    }),
  )
  .handler(async ({ data, context }) => {
    assertStaff(context.user);
    const service = context.getBase44().asServiceRole;
    const options = data.options.map((label, index) => ({
      id: `o${index + 1}-${Math.random().toString(36).slice(2, 7)}`,
      label,
      votes: 0,
    }));
    const poll = await service.entities.Poll.create({
      question: data.question,
      description: data.description,
      options,
      status: "open",
      total_votes: 0,
      author_name: context.user.full_name || "Школа",
    });
    await service.entities.ModerationLog.create({
      action: "poll_created",
      target_type: "Poll",
      target_id: poll.id,
      actor_name: context.user.full_name || "Сотрудник",
      note: data.question,
    });
    return { ok: true, id: poll.id };
  });

export const setPollStatus = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().max(80), status: z.enum(["open", "closed"]) }))
  .handler(async ({ data, context }) => {
    assertStaff(context.user);
    const service = context.getBase44().asServiceRole;
    await service.entities.Poll.update(data.id, { status: data.status });
    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Роли сотрудников                                                    */
/* ------------------------------------------------------------------ */

export const listStaff = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertAdmin(context.user);
    const service = context.getBase44().asServiceRole;
    const users = await service.entities.User.list();
    return (users ?? []).map((user) => ({
      id: user.id,
      full_name: user.full_name || "",
      email: user.email || "",
      role: user.role || "user",
      staff_role: user.staff_role || "student",
    }));
  });

export const setStaffRole = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      userId: z.string().max(80),
      staffRole: z.enum(["student", "moderator", "admin"]),
    }),
  )
  .handler(async ({ data, context }) => {
    assertAdmin(context.user);
    const service = context.getBase44().asServiceRole;
    await service.entities.User.update(data.userId, { staff_role: data.staffRole });
    await service.entities.ModerationLog.create({
      action: "role_change",
      target_type: "User",
      target_id: data.userId,
      actor_name: context.user.full_name || "Администратор",
      note: `Новая роль: ${data.staffRole}`,
    });
    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Аналитика (только агрегированные данные)                            */
/* ------------------------------------------------------------------ */

export const getAnalytics = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertStaff(context.user);
    const service = context.getBase44().asServiceRole;

    const [suggestionsTotal, suggestionsResolved, problemsTotal, reportsTotal, suggestions, problems, polls] =
      await Promise.all([
        service.entities.Suggestion.count({ published: true }),
        service.entities.Suggestion.count({ published: true, status: "resolved" }),
        service.entities.Problem.count({ published: true }),
        service.entities.ConfidentialReport.count({}),
        service.entities.Suggestion.filter({ published: true }, { sort: "-created_date", limit: 300 }),
        service.entities.Problem.filter({ published: true }, { sort: "-created_date", limit: 300 }),
        service.entities.Poll.list({ sort: "-created_date", limit: 50 }),
      ]);

    const suggestionItems = suggestions.items ?? [];
    const problemItems = problems.items ?? [];
    const pollItems = polls.items ?? [];

    const countBy = (items, field) => {
      const map = new Map();
      for (const item of items) map.set(item[field] || "other", (map.get(item[field] || "other") || 0) + 1);
      return [...map.entries()].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count);
    };

    const top = [...suggestionItems].sort((a, b) => (b.likes || 0) - (a.likes || 0)).slice(0, 5);

    const monthly = new Map();
    for (const item of suggestionItems) {
      if (item.status !== "resolved") continue;
      const date = new Date(item.updated_date || item.created_date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      monthly.set(key, (monthly.get(key) || 0) + 1);
    }
    const trend = [...monthly.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-6);

    const votes = pollItems.reduce((sum, poll) => sum + (poll.total_votes || 0), 0);

    return {
      totals: {
        suggestions: suggestionsTotal,
        resolved: suggestionsResolved,
        problems: problemsTotal,
        confidential: reportsTotal,
        votes,
        polls: pollItems.length,
        satisfaction: suggestionsTotal ? Math.round((suggestionsResolved / suggestionsTotal) * 100) : 0,
      },
      byStatus: countBy(suggestionItems, "status"),
      byCategory: countBy(problemItems, "category"),
      top: top.map((item) => ({
        id: item.id,
        title: item.title,
        likes: item.likes || 0,
        status: item.status,
      })),
      trend: trend.map(([month, count]) => ({ month, count })),
    };
  });

/* ------------------------------------------------------------------ */
/* Профиль ученика                                                     */
/* ------------------------------------------------------------------ */

const PROFILE_SECTIONS = [
  { kind: "suggestion", entity: "Suggestion" },
  { kind: "problem", entity: "Problem" },
  { kind: "voice", entity: "FreeVoice" },
];

export const getMyProfile = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const me = context.user.id;

    const [counts, confidential, ...pages] = await Promise.all([
      Promise.all(PROFILE_SECTIONS.map((section) => base44.entities[section.entity].count({ created_by_id: me }))),
      base44.entities.ConfidentialReport.count({ created_by_id: me }),
      ...PROFILE_SECTIONS.map((section) =>
        base44.entities[section.entity].filter({ created_by_id: me }, { sort: "-created_date", limit: 4 }),
      ),
    ]);

    const pendingPages = await Promise.all(
      PROFILE_SECTIONS.map((section) =>
        base44.entities[section.entity].filter(
          { created_by_id: me, published: false },
          { sort: "-created_date", limit: 10 },
        ),
      ),
    );

    const pending = pendingPages
      .flatMap((page, index) =>
        (page.items ?? []).map((item) => ({
          id: item.id,
          kind: PROFILE_SECTIONS[index].kind,
          title: item.title || item.message || item.recipient || "Без названия",
          created_date: item.created_date,
        })),
      )
      .sort((a, b) => new Date(b.created_date) - new Date(a.created_date));

    const posts = pages
      .flatMap((page, index) =>
        (page.items ?? []).filter((item) => item.published !== false).map((item) => ({
          id: item.id,
          kind: PROFILE_SECTIONS[index].kind,
          title: item.title || item.message || item.recipient || "Без названия",
          status: item.status || null,
          likes: item.likes || 0,
          published: item.published !== false,
          created_date: item.created_date,
        })),
      )
      .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
      .slice(0, 6);

    return {
      counts: PROFILE_SECTIONS.reduce((acc, section, index) => ({ ...acc, [section.kind]: counts[index] }), {}),
      confidential,
      posts,
      pending,
    };
  });

/* ------------------------------------------------------------------ */
/* Уведомления                                                         */
/* ------------------------------------------------------------------ */

export const listMyNotifications = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const me = context.user.id;
    const [page, unread] = await Promise.all([
      base44.entities.Notification.filter({ user_id: me }, { sort: "-created_date", limit: 30 }),
      base44.entities.Notification.count({ user_id: me, read: false }),
    ]);
    return { items: page.items ?? [], unread };
  });

export const markNotificationsRead = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().max(80).optional() }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const me = context.user.id;

    if (data?.id) {
      const record = await service.entities.Notification.get(data.id);
      if (record?.user_id === me && !record.read) {
        await service.entities.Notification.update(data.id, { read: true });
      }
      return { ok: true };
    }

    await service.entities.Notification.updateMany({ user_id: me, read: false }, { $set: { read: true } });
    return { ok: true };
  });
