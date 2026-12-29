import { Navigate, Outlet, createBrowserRouter } from "react-router-dom";
import { AdminSummary } from "../features/admin/AdminSummary.tsx";
import { AnnouncementForm } from "../features/announcements/AnnouncementForm.tsx";
import { AnnouncementList } from "../features/announcements/AnnouncementList.tsx";
import { LoginPage } from "../features/auth/LoginPage.tsx";
import { RequireAuth } from "../features/auth/RequireAuth.tsx";
import { ResetPasswordPage } from "../features/auth/ResetPasswordPage.tsx";
import { SessionProvider } from "../features/auth/session.tsx";
import { HomePage } from "../features/home/HomePage.tsx";
import { PersonnelForm } from "../features/personnel/PersonnelForm.tsx";
import { PersonnelList } from "../features/personnel/PersonnelList.tsx";
import { AdminShellPage } from "../features/shell/AdminShellPage.tsx";
import { CalisanShellPage } from "../features/shell/CalisanShellPage.tsx";
import { SefShellPage } from "../features/shell/SefShellPage.tsx";
import { MaterialForm } from "../features/materials/MaterialForm.tsx";
import { MaterialList } from "../features/materials/MaterialList.tsx";
import { RequestForm } from "../features/materials/RequestForm.tsx";
import { RequestList } from "../features/materials/RequestList.tsx";
import { StockMovementList } from "../features/materials/StockMovementList.tsx";
import { FileList } from "../features/files/FileList.tsx";
import { FinanceForm } from "../features/finance/FinanceForm.tsx";
import { FinanceList } from "../features/finance/FinanceList.tsx";
import { DailyReportForm } from "../features/reports/DailyReportForm.tsx";
import { DailyReportList } from "../features/reports/DailyReportList.tsx";
import { SiteForm } from "../features/sites/SiteForm.tsx";
import { SiteList } from "../features/sites/SiteList.tsx";
import { ActionForm } from "../features/isg/ActionForm.tsx";
import { ActionList } from "../features/isg/ActionList.tsx";
import { ChecklistForm } from "../features/isg/ChecklistForm.tsx";
import { ChecklistList } from "../features/isg/ChecklistList.tsx";
import { HazardForm } from "../features/isg/HazardForm.tsx";
import { HazardList } from "../features/isg/HazardList.tsx";
import { IncidentForm } from "../features/isg/IncidentForm.tsx";
import { IncidentList } from "../features/isg/IncidentList.tsx";
import { TaskForm } from "../features/tasks/TaskForm.tsx";
import { TaskList } from "../features/tasks/TaskList.tsx";

export const router = createBrowserRouter([
  {
    element: <SessionProvider />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/giris", element: <LoginPage /> },
      { path: "/sifre-yenile", element: <ResetPasswordPage /> },
      {
        path: "/admin",
        element: (
          <RequireAuth allow="admin">
            <AdminShellPage />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <AdminSummary /> },
          { path: "santiyeler", element: <SiteList canManage /> },
          { path: "santiyeler/yeni", element: <SiteForm /> },
          { path: "santiyeler/:siteId", element: <SiteForm /> },
          { path: "personel", element: <PersonnelList canManage siteScope="admin" /> },
          { path: "personel/yeni", element: <PersonnelForm /> },
          { path: "personel/:userId", element: <PersonnelForm /> },
          {
            path: "duyurular",
            element: (
              <AnnouncementList
                canWrite
                siteScope="admin"
                newPath="/admin/duyurular/yeni"
                editBase="/admin/duyurular"
              />
            ),
          },
          { path: "duyurular/yeni", element: <AnnouncementForm /> },
          { path: "duyurular/:announcementId", element: <AnnouncementForm /> },
          {
            path: "gorevler",
            element: (
              <TaskList
                mode="manage"
                siteScope="admin"
                newPath="/admin/gorevler/yeni"
                editBase="/admin/gorevler"
              />
            ),
          },
          { path: "gorevler/yeni", element: <TaskForm /> },
          { path: "gorevler/:taskId", element: <TaskForm /> },
          {
            path: "faaliyet",
            element: (
              <DailyReportList
                canWrite
                siteScope="admin"
                newPath="/admin/faaliyet/yeni"
              />
            ),
          },
          { path: "faaliyet/yeni", element: <DailyReportForm /> },
          {
            path: "malzeme",
            element: (
              <MaterialList
                siteScope="admin"
                newPath="/admin/malzeme/yeni"
                editBase="/admin/malzeme"
              />
            ),
          },
          { path: "malzeme/yeni", element: <MaterialForm /> },
          { path: "malzeme/:materialId", element: <MaterialForm /> },
          {
            path: "talepler",
            element: <RequestList canReview siteScope="admin" newPath={null} />,
          },
          { path: "stok", element: <StockMovementList canWrite siteScope="admin" /> },
          { path: "finans", element: <FinanceList /> },
          { path: "finans/yeni", element: <FinanceForm /> },
          { path: "finans/:entryId", element: <FinanceForm /> },
          { path: "belgeler", element: <FileList siteScope="admin" /> },
          {
            path: "isg",
            element: <Outlet />,
            children: [
              { index: true, element: <Navigate to="kontrol" replace /> },
              { path: "kontrol", element: <ChecklistList siteScope="admin" /> },
              { path: "kontrol/yeni", element: <ChecklistForm /> },
              { path: "kontrol/:checklistId", element: <ChecklistForm /> },
              { path: "tehlike", element: <HazardList siteScope="admin" /> },
              { path: "tehlike/yeni", element: <HazardForm /> },
              { path: "olay", element: <IncidentList siteScope="admin" /> },
              { path: "olay/yeni", element: <IncidentForm /> },
              { path: "duzeltici", element: <ActionList siteScope="admin" /> },
              { path: "duzeltici/yeni", element: <ActionForm /> },
            ],
          },
        ],
      },
      {
        path: "/sef",
        element: (
          <RequireAuth allow="santiye_sefi">
            <SefShellPage />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <Navigate to="santiyeler" replace /> },
          { path: "santiyeler", element: <SiteList canManage={false} /> },
          { path: "personel", element: <PersonnelList canManage={false} canInvite siteScope="member" /> },
          { path: "personel/yeni", element: <PersonnelForm /> },
          {
            path: "duyurular",
            element: (
              <AnnouncementList
                canWrite
                siteScope="member"
                newPath="/sef/duyurular/yeni"
                editBase="/sef/duyurular"
              />
            ),
          },
          { path: "duyurular/yeni", element: <AnnouncementForm /> },
          { path: "duyurular/:announcementId", element: <AnnouncementForm /> },
          {
            path: "gorevler",
            element: (
              <TaskList
                mode="manage"
                siteScope="member"
                newPath="/sef/gorevler/yeni"
                editBase="/sef/gorevler"
              />
            ),
          },
          { path: "gorevler/yeni", element: <TaskForm /> },
          { path: "gorevler/:taskId", element: <TaskForm /> },
          {
            path: "faaliyet",
            element: (
              <DailyReportList canWrite siteScope="member" newPath="/sef/faaliyet/yeni" />
            ),
          },
          { path: "faaliyet/yeni", element: <DailyReportForm /> },
          {
            path: "malzeme",
            element: (
              <MaterialList
                siteScope="member"
                newPath="/sef/malzeme/yeni"
                editBase="/sef/malzeme"
              />
            ),
          },
          { path: "malzeme/yeni", element: <MaterialForm /> },
          { path: "malzeme/:materialId", element: <MaterialForm /> },
          {
            path: "talepler",
            element: <RequestList canReview siteScope="member" newPath={null} />,
          },
          { path: "stok", element: <StockMovementList canWrite siteScope="member" /> },
          { path: "belgeler", element: <FileList siteScope="member" /> },
          {
            path: "isg",
            element: <Outlet />,
            children: [
              { index: true, element: <Navigate to="kontrol" replace /> },
              { path: "kontrol", element: <ChecklistList siteScope="member" /> },
              { path: "kontrol/yeni", element: <ChecklistForm /> },
              { path: "kontrol/:checklistId", element: <ChecklistForm /> },
              { path: "tehlike", element: <HazardList siteScope="member" /> },
              { path: "tehlike/yeni", element: <HazardForm /> },
              { path: "olay", element: <IncidentList siteScope="member" /> },
              { path: "olay/yeni", element: <IncidentForm /> },
              { path: "duzeltici", element: <ActionList siteScope="member" /> },
              { path: "duzeltici/yeni", element: <ActionForm /> },
            ],
          },
        ],
      },
      {
        path: "/calisan",
        element: (
          <RequireAuth allow="calisan">
            <CalisanShellPage />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <Navigate to="gorevler" replace /> },
          {
            path: "gorevler",
            element: (
              <TaskList
                mode="own"
                siteScope="member"
                newPath="/calisan/gorevler"
                editBase="/calisan/gorevler"
              />
            ),
          },
          {
            path: "duyurular",
            element: (
              <AnnouncementList
                canWrite={false}
                siteScope="member"
                newPath="/calisan/duyurular"
                editBase="/calisan/duyurular"
              />
            ),
          },
          {
            path: "faaliyet",
            element: (
              <DailyReportList
                canWrite={false}
                siteScope="member"
                newPath="/calisan/faaliyet"
              />
            ),
          },
          {
            path: "talepler",
            element: (
              <RequestList
                canReview={false}
                siteScope="member"
                newPath="/calisan/talepler/yeni"
              />
            ),
          },
          { path: "talepler/yeni", element: <RequestForm /> },
          { path: "belgeler", element: <FileList siteScope="member" /> },
          {
            path: "isg",
            element: <Outlet />,
            children: [
              { index: true, element: <Navigate to="kontrol" replace /> },
              { path: "kontrol", element: <ChecklistList siteScope="member" /> },
              { path: "tehlike", element: <HazardList siteScope="member" /> },
              { path: "tehlike/yeni", element: <HazardForm /> },
              { path: "olay", element: <IncidentList siteScope="member" /> },
              { path: "olay/yeni", element: <IncidentForm /> },
              { path: "duzeltici", element: <ActionList siteScope="member" /> },
              { path: "*", element: <Navigate to="kontrol" replace /> },
            ],
          },
          { path: "*", element: <Navigate to="gorevler" replace /> },
        ],
      },
    ],
  },
]);
