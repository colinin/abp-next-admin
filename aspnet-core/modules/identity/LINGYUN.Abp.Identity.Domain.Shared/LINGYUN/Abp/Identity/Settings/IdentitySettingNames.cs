namespace LINGYUN.Abp.Identity.Settings;

public static class IdentitySettingNames
{
    private const string Prefix = "Abp.Identity";
    public static class User
    {
        private const string UserPrefix = Prefix + ".User";
        /// <summary>
        /// 用户手机验证短信模板
        /// </summary>
        public const string SmsPhoneNumberConfirmed = UserPrefix + ".SmsPhoneNumberConfirmed";
        /// <summary>
        /// 用户注册短信验证码模板号
        /// </summary>
        public const string SmsNewUserRegister = UserPrefix + ".SmsNewUserRegister";
        /// <summary>
        /// 用户登录短信验证码模板号
        /// </summary>
        public const string SmsUserSignin = UserPrefix + ".SmsUserSignin";
        /// <summary>
        /// 用户重置密码短信验证码模板号
        /// </summary>
        public const string SmsResetPassword = UserPrefix + ".SmsResetPassword";
        /// <summary>
        /// 短信验证码重复间隔时间
        /// </summary>
        public const string SmsRepetInterval = UserPrefix + ".SmsRepetInterval";
        /// <summary>
        /// 邮件注册验证码重复间隔时间
        /// </summary>
        public const string EmailRegisterRepetInterval = UserPrefix + ".EmailRegisterRepetInterval";
    }

    public static class Session
    {
        private const string SessionPrefix = Prefix + ".Session";
        /// <summary>
        /// 并发登录策略
        /// see: https://github.com/abpio/abp-commercial-docs/blob/dev/en/modules/identity/session-management.md#prevent-concurrent-login
        /// </summary>
        public const string ConcurrentLoginStrategy = SessionPrefix + ".ConcurrentLoginStrategy";
        /// <summary>
        /// 限制相同设备登录数量
        /// </summary>
        public const string LogoutFromSameTypeDevicesLimit = SessionPrefix + ".LogoutFromSameTypeDevicesLimit";
    }

    public static class Security
    {
        private const string SecurityPrefix = Prefix + ".Security";

        public const string TwoFactorBehaviour = SecurityPrefix + ".TwoFactorBehaviour";

        public const string UsersCanChangeTwoFactor = SecurityPrefix + ".UsersCanChangeTwoFactor";

        public const string AdminRoleTwoFactorForceEnabled = SecurityPrefix + ".AdminRoleTwoFactorForceEnabled";

        public const string ProhibitDefaultAdminRole = SecurityPrefix + ".ProhibitDefaultAdminRole";

        public const string GenerateRecoveryCodeNumber = SecurityPrefix + ".GenerateRecoveryCodeNumber";
    }

    public static class SignIn
    {
        private const string SignInPrefix = "Abp.Identity.SignIn";

        public const string RequireCaptchaVerification = SignInPrefix + ".RequireCaptchaVerification";

        public const string CaptchaComponent = SignInPrefix + ".CaptchaComponent";
    }

    public static class Link
    {
        private const string LinkPrefix = Prefix + ".Link";
        /// <summary>
        /// 用户登录页(包含协议的登录地址串,用于发送用户登录邮件中的链接)
        /// </summary>
        public const string UserLoginUri = LinkPrefix + ".UserLoginUri";
    }

    public static class Passkey
    {
        private const string PasskeyPrefix = Prefix + ".Passkey";
        /// <summary>
        /// 是否启用Passkey
        /// </summary>
        public const string Enabled = PasskeyPrefix + ".Enabled";
        /// <summary>
        /// 允许用户注册多少通行密钥
        /// </summary>
        public const string MaxinumPasskeysPerUser = PasskeyPrefix + ".MaxinumPasskeysPerUser";
    }
}
