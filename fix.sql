UPDATE "Application" SET status = 'REQUESTED' WHERE "problemStatementId" IN (SELECT id FROM "ProblemStatement" WHERE status = 'OPEN') AND status = 'ASSIGNED';
