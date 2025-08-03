import { Route, Routes } from "react-router-dom";
import BaseLayout from "./layout/BaseLayout";
import Login from "./pages/auth/login";
import SignUp from "./pages/auth/signup";
import ConfirmAccount from "./pages/auth/confirm-account";
import ForgotPassword from "./pages/auth/forgot-password";
import ResetPassword from "./pages/auth/reset-password";
import AuthRoute from "./routes/auth.route";
import PublicRoute from "./routes/public.route";
import Home from "./pages/home";
import Session from "./pages/sessions";
import AppLayout from "./layout/AppLayout";
import SendMoneyPage from "./pages/send";
import WalletTopupPage from "./pages/topup";
import AddBeneficiaryPage from "./pages/add-beneficiary";

const PageNotFound = () => {
  return <p>Page not found</p>;
};

function App() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route element={<BaseLayout />}>
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<SignUp />} />
          <Route path="confirm-account" element={<ConfirmAccount />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
        </Route>
      </Route>
      <Route element={<AuthRoute />}>
        <Route element={<AppLayout />}>
          <Route path="" element={<Home />} />
          <Route path="sessions" element={<Session />} />
          <Route path="top-up" element={<WalletTopupPage />} />
          <Route path="add-beneficiary" element={<AddBeneficiaryPage />} />
          <Route path="send" element={<SendMoneyPage />} />
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}

export default App;
