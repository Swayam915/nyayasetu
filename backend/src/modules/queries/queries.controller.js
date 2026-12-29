const queriesService = require("./queries.service");

class QueriesController {
  async createQuery(req, res, next) {
    try {
      const query = await queriesService.createQuery(req.body, req.headers.authorization);
      return res.status(201).json({
        success: true,
        query,
      });
    } catch (err) {
      next(err);
    }
  }

  async getQueries(req, res, next) {
    try {
      const queries = await queriesService.getQueries(req.headers.authorization, req.query);
      return res.status(200).json({
        success: true,
        queries,
      });
    } catch (err) {
      next(err);
    }
  }

  async getQueryById(req, res, next) {
    try {
      const query = await queriesService.getQueryById(req.params.id, req.user);
      return res.json({
        success: true,
        query,
      });
    } catch (err) {
      next(err);
    }
  }

  async updateQuery(req, res, next) {
    try {
      const updated = await queriesService.updateQuery(req.params.id, req.body, req.user);
      return res.status(200).json({
        success: true,
        query: updated,
      });
    } catch (err) {
      next(err);
    }
  }

  async addResponse(req, res, next) {
    try {
      const populated = await queriesService.addResponse(
        req.params.id,
        req.user,
        req.body.message
      );
      return res.status(201).json({
        success: true,
        message: "Response added.",
        query: populated,
      });
    } catch (err) {
      next(err);
    }
  }

  async getAdminQueries(req, res, next) {
    try {
      const queries = await queriesService.getAdminQueries(req.query);
      return res.json({
        success: true,
        queries,
      });
    } catch (err) {
      next(err);
    }
  }

  async assignQuery(req, res, next) {
    try {
      const { lawyer_id } = req.body;
      const query = await queriesService.assignQuery(req.params.id, lawyer_id);
      return res.json({
        success: true,
        message: lawyer_id ? "Case assigned to lawyer." : "Case unassigned.",
        query,
      });
    } catch (err) {
      next(err);
    }
  }

  async updateAdminQueryStatus(req, res, next) {
    try {
      const query = await queriesService.updateAdminQueryStatus(req.params.id, req.body.status);
      return res.json({
        success: true,
        message: "Status updated.",
        query,
      });
    } catch (err) {
      next(err);
    }
  }

  async getLawyerCases(req, res, next) {
    try {
      const cases = await queriesService.getLawyerCases(req.user._id, req.query);
      return res.json({
        success: true,
        cases,
      });
    } catch (err) {
      next(err);
    }
  }

  async getLawyerCaseById(req, res, next) {
    try {
      const caseDoc = await queriesService.getLawyerCaseById(req.params.id, req.user);
      return res.json({
        success: true,
        case: caseDoc,
      });
    } catch (err) {
      next(err);
    }
  }

  async rejectLawyerCase(req, res, next) {
    try {
      await queriesService.rejectLawyerCase(req.params.id, req.user);
      return res.json({
        success: true,
        message: "Case returned to unassigned pool.",
      });
    } catch (err) {
      next(err);
    }
  }

  async updateLawyerCaseStatus(req, res, next) {
    try {
      const updatedCase = await queriesService.updateLawyerCaseStatus(
        req.params.id,
        req.user,
        req.body.status
      );
      return res.json({
        success: true,
        message: `Case marked as ${req.body.status}.`,
        case: updatedCase,
      });
    } catch (err) {
      next(err);
    }
  }

  async getLawyerClients(req, res, next) {
    try {
      const clients = await queriesService.getLawyerClients(req.user._id);
      return res.json({
        success: true,
        clients,
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new QueriesController();

