const queriesRepository = require("./queries.repository");
const usersRepository = require("../users/users.repository");
const { verifyToken } = require("../../shared/utils/jwt.util");
const {
  BadRequestError,
  NotFoundError,
  ForbiddenError,
  ConflictError,
} = require("../../shared/errors/app-error");

class QueriesService {
  extractOptionalCaller(authHeader) {
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return { callerId: null, callerRole: null };
    }
    try {
      const token = authHeader.split(" ")[1];
      const decoded = verifyToken(token);
      return { callerId: decoded.id, callerRole: null };
    } catch (_) {
      return { callerId: null, callerRole: null };
    }
  }

  async getCallerRoleAndId(authHeader) {
    const { callerId } = this.extractOptionalCaller(authHeader);
    if (!callerId) return { callerId: null, callerRole: null };

    const caller = await usersRepository.findById(callerId, "role");
    if (caller) {
      return { callerId: caller._id, callerRole: caller.role };
    }
    return { callerId: null, callerRole: null };
  }

  async createQuery(queryPayload, authHeader) {
    const { callerId } = this.extractOptionalCaller(authHeader);
    const {
      query_id,
      user_input,
      detected_category,
      confidence_score,
      urgency_level,
      suggested_lawyer_type,
      document_uploaded,
      status,
      title,
    } = queryPayload;

    const existing = await queriesRepository.findByQueryId(query_id);
    if (existing) {
      throw new ConflictError(`Query ${query_id} already exists.`);
    }

    const query = await queriesRepository.create({
      query_id,
      user_id: callerId || null,
      user_input,
      title: title || user_input.slice(0, 80),
      detected_category: detected_category || "Other",
      confidence_score: confidence_score || "Low",
      urgency_level: urgency_level || "low",
      suggested_lawyer_type: suggested_lawyer_type || "General Lawyer",
      document_uploaded: Boolean(document_uploaded),
      status: status || "pending",
    });

    return query;
  }

  async getQueries(authHeader, queryParams = {}) {
    const { callerId, callerRole } = await this.getCallerRoleAndId(authHeader);

    let filter = {};
    if (callerRole === "user") {
      filter = { $or: [{ user_id: callerId }, { user_id: null }] };
    } else if (callerRole === "lawyer") {
      filter = { lawyer_id: callerId };
    }

    if (queryParams.status) filter.status = queryParams.status;
    if (queryParams.urgency) filter.urgency_level = queryParams.urgency;
    if (queryParams.category) filter.detected_category = queryParams.category;
    if (queryParams.lawyer_id && callerRole === "admin") filter.lawyer_id = queryParams.lawyer_id;
    if (queryParams.user_id && callerRole === "admin") filter.user_id = queryParams.user_id;

    return queriesRepository.find(
      filter,
      { createdAt: -1 },
      "name email",
      "name email specialization"
    );
  }

  async getQueryById(id) {
    const query = await queriesRepository.findByIdWithRelations(id);
    if (!query) {
      throw new NotFoundError("Query not found.");
    }
    return query;
  }

  async updateQuery(queryId, updateFields = {}) {
    const allowedUpdates = {};
    const validStatuses = [
      "pending",
      "in_progress",
      "resolved",
      "submitted",
      "analyzed",
      "completed",
    ];

    if (updateFields.status !== undefined) {
      if (!validStatuses.includes(updateFields.status)) {
        throw new BadRequestError(`Invalid status. Must be one of: ${validStatuses.join(", ")}`);
      }
      allowedUpdates.status = updateFields.status;
    }

    if (updateFields.document_uploaded !== undefined) {
      allowedUpdates.document_uploaded = Boolean(updateFields.document_uploaded);
    }

    if (!Object.keys(allowedUpdates).length) {
      throw new BadRequestError("No valid fields to update.");
    }

    const updated = await queriesRepository.updateByQueryId(queryId, allowedUpdates);
    if (!updated) {
      throw new NotFoundError(`No query found with id ${queryId}.`);
    }

    return updated;
  }

  async addResponse(queryId, user, message) {
    const query = await queriesRepository.findById(queryId);
    if (!query) {
      throw new NotFoundError("Query not found.");
    }

    if (
      user.role === "lawyer" &&
      query.lawyer_id &&
      query.lawyer_id.toString() !== user._id.toString()
    ) {
      throw new ForbiddenError("You can only respond to queries assigned to you.");
    }

    query.responses.push({
      author_id: user._id,
      author_name: user.name,
      author_role: user.role,
      message: message.trim(),
    });

    if (user.role === "lawyer" && query.status === "pending") {
      query.status = "in_progress";
    }

    await query.save();

    return queriesRepository.findByIdWithRelations(
      query._id,
      "name email",
      "name email specialization"
    );
  }

  async getAdminQueries(queryParams = {}) {
    const filter = {};

    if (
      queryParams.status &&
      ["pending", "in_progress", "resolved", "submitted", "analyzed", "completed"].includes(
        queryParams.status
      )
    ) {
      filter.status = queryParams.status;
    }
    if (
      queryParams.urgency &&
      ["high", "medium", "low"].includes(queryParams.urgency)
    ) {
      filter.urgency_level = queryParams.urgency;
    }
    if (queryParams.category) {
      filter.detected_category = queryParams.category;
    }
    if (queryParams.lawyer_id) {
      filter.lawyer_id = queryParams.lawyer_id === "unassigned" ? null : queryParams.lawyer_id;
    }
    if (queryParams.user_id) {
      filter.user_id = queryParams.user_id;
    }

    return queriesRepository.find(
      filter,
      { createdAt: -1 },
      "name email phone",
      "name email specialization"
    );
  }

  async assignQuery(queryId, lawyerId) {
    if (lawyerId) {
      const lawyer = await usersRepository.findById(lawyerId);
      if (!lawyer || lawyer.role !== "lawyer") {
        throw new BadRequestError("Target user is not a registered lawyer.");
      }
    }

    const updated = await queriesRepository.updateById(
      queryId,
      {
        $set: {
          lawyer_id: lawyerId || null,
          ...(lawyerId ? { status: "in_progress" } : { status: "pending" }),
        },
      },
      { new: true }
    );

    if (!updated) {
      throw new NotFoundError("Query not found.");
    }

    return queriesRepository.findByIdWithRelations(
      updated._id,
      "name email",
      "name email specialization"
    );
  }

  async updateAdminQueryStatus(queryId, status) {
    const validStatuses = [
      "pending",
      "in_progress",
      "resolved",
      "submitted",
      "analyzed",
      "completed",
    ];

    if (!status || !validStatuses.includes(status)) {
      throw new BadRequestError(`Invalid status. Must be one of: ${validStatuses.join(", ")}`);
    }

    const updated = await queriesRepository.updateById(
      queryId,
      { $set: { status } },
      { new: true }
    );

    if (!updated) {
      throw new NotFoundError("Query not found.");
    }

    return queriesRepository.findByIdWithRelations(
      updated._id,
      "name email",
      "name email specialization"
    );
  }

  async getLawyerCases(lawyerId, queryParams = {}) {
    const filter = { lawyer_id: lawyerId };

    if (
      queryParams.status &&
      ["pending", "in_progress", "resolved", "submitted", "analyzed", "completed"].includes(
        queryParams.status
      )
    ) {
      filter.status = queryParams.status;
    }
    if (
      queryParams.urgency &&
      ["high", "medium", "low"].includes(queryParams.urgency)
    ) {
      filter.urgency_level = queryParams.urgency;
    }
    if (queryParams.category) {
      filter.detected_category = queryParams.category;
    }

    return queriesRepository.find(
      filter,
      { createdAt: -1 },
      "name email phone",
      "name email specialization"
    );
  }

  async getLawyerCaseById(caseId, lawyerUser) {
    const caseDoc = await queriesRepository.findByIdWithRelations(
      caseId,
      "name email phone",
      "name email specialization barCouncilId experience"
    );

    if (!caseDoc) {
      throw new NotFoundError("Case not found.");
    }

    if (
      lawyerUser.role === "lawyer" &&
      caseDoc.lawyer_id &&
      caseDoc.lawyer_id._id.toString() !== lawyerUser._id.toString()
    ) {
      throw new ForbiddenError("Access denied. This case is not assigned to you.");
    }

    return caseDoc;
  }

  async rejectLawyerCase(caseId, lawyerUser) {
    const caseDoc = await queriesRepository.findById(caseId);
    if (!caseDoc) {
      throw new NotFoundError("Case not found.");
    }

    if (
      lawyerUser.role === "lawyer" &&
      caseDoc.lawyer_id?.toString() !== lawyerUser._id.toString()
    ) {
      throw new ForbiddenError("This case is not assigned to you.");
    }

    caseDoc.lawyer_id = null;
    caseDoc.status = "pending";
    await caseDoc.save();

    return true;
  }

  async updateLawyerCaseStatus(caseId, lawyerUser, status) {
    const validStatuses = ["pending", "in_progress", "resolved"];
    if (!status || !validStatuses.includes(status)) {
      throw new BadRequestError(`Invalid status. Lawyers can set: ${validStatuses.join(", ")}`);
    }

    const caseDoc = await queriesRepository.findById(caseId);
    if (!caseDoc) {
      throw new NotFoundError("Case not found.");
    }

    if (
      lawyerUser.role === "lawyer" &&
      caseDoc.lawyer_id?.toString() !== lawyerUser._id.toString()
    ) {
      throw new ForbiddenError("Access denied. This case is not assigned to you.");
    }

    caseDoc.status = status;
    await caseDoc.save();

    return queriesRepository.findByIdWithRelations(
      caseDoc._id,
      "name email",
      "name email specialization"
    );
  }

  async getLawyerClients(lawyerId) {
    const cases = await queriesRepository.find(
      { lawyer_id: lawyerId, user_id: { $ne: null } },
      { createdAt: -1 },
      "name email phone createdAt",
      ""
    );

    const clientMap = new Map();
    for (const c of cases) {
      if (!c.user_id) continue;
      const uid = c.user_id._id.toString();
      if (!clientMap.has(uid)) {
        clientMap.set(uid, {
          user: c.user_id,
          totalCases: 0,
          openCases: 0,
          lastCase: c.createdAt,
        });
      }
      const entry = clientMap.get(uid);
      entry.totalCases++;
      if (c.status !== "resolved") entry.openCases++;
      if (c.createdAt > entry.lastCase) entry.lastCase = c.createdAt;
    }

    return Array.from(clientMap.values());
  }
}

module.exports = new QueriesService();

