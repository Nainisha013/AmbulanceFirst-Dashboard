import React from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CrewLayout } from './features/crew/CrewLayout';
import { CrewHomePage, CrewStartPage } from './features/crew/CrewHomeAndStart';
import { CrewChecklistPage } from './features/crew/CrewChecklistPage';
import {
  CrewReviewPage,
  CrewDonePage,
  CrewHistoryPage,
  CrewAuditViewPage,
} from './features/crew/CrewReviewAndDone';
import { PortalLayout } from './features/verification-portal/PortalLayout';
import {
  PortalOtpPage,
  PortalOverviewPage,
} from './features/verification-portal/PortalOtpAndOverview';
import {
  PortalStepPage,
  PortalReviewPage,
  PortalDonePage,
  PortalCorrectionPage,
} from './features/verification-portal/PortalStepAndReview';
import { NotFoundPage } from './features/misc/NotFoundPage';

const AdminPublicRoutes: React.FC = () => {
  const isCrewRoute = useLocation().pathname.startsWith('/crew');

  return (
    <div className="admin-workspace">
      <Routes>
        {isCrewRoute ? (
          <Route element={<CrewLayout />}>
            <Route index element={<Navigate to="home" replace />} />
            <Route path="home" element={<CrewHomePage />} />
            <Route path="audit/start" element={<CrewStartPage />} />
            <Route path="audit/history" element={<CrewHistoryPage />} />
            <Route path="audit/:auditId/check" element={<CrewChecklistPage />} />
            <Route path="audit/:auditId/review" element={<CrewReviewPage />} />
            <Route path="audit/:auditId/done" element={<CrewDonePage />} />
            <Route path="audit/:auditId" element={<CrewAuditViewPage />} />
          </Route>
        ) : (
          <Route element={<PortalLayout />}>
            <Route path=":token" element={<PortalOtpPage />} />
            <Route path=":token/overview" element={<PortalOverviewPage />} />
            <Route path=":token/step/:stepKey" element={<PortalStepPage />} />
            <Route path=":token/review" element={<PortalReviewPage />} />
            <Route path=":token/done" element={<PortalDonePage />} />
            <Route path=":token/corrections" element={<PortalCorrectionPage />} />
          </Route>
        )}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
};

export default AdminPublicRoutes;
