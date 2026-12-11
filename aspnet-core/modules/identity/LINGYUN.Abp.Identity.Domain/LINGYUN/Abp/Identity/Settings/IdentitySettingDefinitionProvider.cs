using Volo.Abp.Identity.Localization;
using Volo.Abp.Localization;
using Volo.Abp.Settings;

namespace LINGYUN.Abp.Identity.Settings;

public class IdentitySettingDefinitionProvider : SettingDefinitionProvider
{
    private const string GroupName = "Identity";
    private const int GroupOrder = 10;
    public override void Define(ISettingDefinitionContext context)
    {
        var resourceName = LocalizationResourceNameAttribute.GetName(typeof(IdentityResource));

        context.Add(
            new SettingDefinition(
                name: IdentitySettingNames.User.SmsNewUserRegister,
                defaultValue: "",
                displayName: L("DisplayName:Abp.Identity.User.SmsNewUserRegister"),
                description: L("Description:Abp.Identity.User.SmsNewUserRegister"),
                isVisibleToClients: false)
            .WithProviders(
                DefaultValueSettingValueProvider.ProviderName,
                ConfigurationSettingValueProvider.ProviderName,
                GlobalSettingValueProvider.ProviderName,
                TenantSettingValueProvider.ProviderName)
            .WithGroup(GroupName, L("Settings:Identity"), GroupOrder)
            .WithParent("User", L("Settings:Identity.User"), order: 1)
            .WithOrder(0)
            .WithValueType(ValueType.String),
            new SettingDefinition(
                name: IdentitySettingNames.User.SmsUserSignin,
                defaultValue: "",
                displayName: L("DisplayName:Abp.Identity.User.SmsUserSignin"),
                description: L("Description:Abp.Identity.User.SmsUserSignin"),
                isVisibleToClients: false)
            .WithProviders(
                DefaultValueSettingValueProvider.ProviderName,
                ConfigurationSettingValueProvider.ProviderName,
                GlobalSettingValueProvider.ProviderName,
                TenantSettingValueProvider.ProviderName)
            .WithGroup(GroupName, L("Settings:Identity"), GroupOrder)
            .WithParent("User", L("Settings:Identity.User"), order: 1)
            .WithOrder(1)
            .WithValueType(ValueType.String),
            new SettingDefinition(
                name: IdentitySettingNames.User.SmsResetPassword,
                defaultValue: "",
                displayName: L("DisplayName:Abp.Identity.User.SmsResetPassword"),
                description: L("Description:Abp.Identity.User.SmsResetPassword"),
                isVisibleToClients: false)
            .WithProviders(
                DefaultValueSettingValueProvider.ProviderName,
                ConfigurationSettingValueProvider.ProviderName,
                GlobalSettingValueProvider.ProviderName,
                TenantSettingValueProvider.ProviderName)
            .WithGroup(GroupName, L("Settings:Identity"), GroupOrder)
            .WithParent("User", L("Settings:Identity.User"), order: 1)
            .WithOrder(2)
            .WithValueType(ValueType.String),
            new SettingDefinition(
                name: IdentitySettingNames.User.SmsPhoneNumberConfirmed,
                defaultValue: "",
                displayName: L("DisplayName:Abp.Identity.User.SmsPhoneNumberConfirmed"),
                description: L("Description:Abp.Identity.User.SmsPhoneNumberConfirmed"),
                isVisibleToClients: false)
            .WithProviders(
                DefaultValueSettingValueProvider.ProviderName,
                ConfigurationSettingValueProvider.ProviderName,
                GlobalSettingValueProvider.ProviderName,
                TenantSettingValueProvider.ProviderName)
            .WithGroup(GroupName, L("Settings:Identity"), GroupOrder)
            .WithParent("User", L("Settings:Identity.User"), order: 1)
            .WithOrder(3)
            .WithValueType(ValueType.String),
            new SettingDefinition(
                name: IdentitySettingNames.User.SmsRepetInterval,
                defaultValue: "5",
                displayName: L("DisplayName:Abp.Identity.User.SmsRepetInterval"),
                description: L("Description:Abp.Identity.User.SmsRepetInterval"),
                isVisibleToClients: false)
            .WithProviders(
                DefaultValueSettingValueProvider.ProviderName,
                ConfigurationSettingValueProvider.ProviderName,
                GlobalSettingValueProvider.ProviderName,
                TenantSettingValueProvider.ProviderName)
            .WithGroup(GroupName, L("Settings:Identity"), GroupOrder)
            .WithParent("User", L("Settings:Identity.User"), order: 1)
            .WithOrder(4)
            .WithValueType(ValueType.Number),
            new SettingDefinition(
                name: IdentitySettingNames.User.EmailRegisterRepetInterval,
                defaultValue: "1",
                displayName: L("DisplayName:Abp.Identity.User.EmailRegisterRepetInterval"),
                description: L("Description:Abp.Identity.User.EmailRegisterRepetInterval"),
                isVisibleToClients: false)
            .WithProviders(
                DefaultValueSettingValueProvider.ProviderName,
                ConfigurationSettingValueProvider.ProviderName,
                GlobalSettingValueProvider.ProviderName,
                TenantSettingValueProvider.ProviderName)
            .WithGroup(GroupName, L("Settings:Identity"), GroupOrder)
            .WithParent("User", L("Settings:Identity.User"), order: 1)
            .WithOrder(5)
            .WithValueType(ValueType.Number),

            new SettingDefinition(
                name: IdentitySettingNames.Security.TwoFactorBehaviour,
                defaultValue: IdentityTwoFactorBehaviour.Optional.ToString(),
                displayName: L("DisplayName:Abp.Identity.TwoFactorBehaviour"),
                description: L("Description:Abp.Identity.TwoFactorBehaviour"),
                isVisibleToClients: true)
            .WithProviders(
                DefaultValueSettingValueProvider.ProviderName,
                ConfigurationSettingValueProvider.ProviderName,
                GlobalSettingValueProvider.ProviderName,
                TenantSettingValueProvider.ProviderName)
            .WithGroup(GroupName, L("Settings:Identity"), GroupOrder)
            .WithParent("Security", L("Settings:Identity.Security"), order: 5)
            .WithOrder(0)
            .WithOptions([
                new LocalizableValue<string>(resourceName,"IdentityTwoFactorBehaviour:Optional",IdentityTwoFactorBehaviour.Optional.ToString()),
                new LocalizableValue<string>(resourceName,"IdentityTwoFactorBehaviour:Disabled",IdentityTwoFactorBehaviour.Disabled.ToString()),
                new LocalizableValue<string>(resourceName,"IdentityTwoFactorBehaviour:Forced",IdentityTwoFactorBehaviour.Forced.ToString()),
            ]),
            new SettingDefinition(
                name: IdentitySettingNames.Security.UsersCanChangeTwoFactor,
                defaultValue: true.ToString(),
                displayName: L("DisplayName:Abp.Identity.UsersCanChangeTwoFactor"),
                description: L("Description:Abp.Identity.UsersCanChangeTwoFactor"),
                isVisibleToClients: true)
            .WithProviders(
                DefaultValueSettingValueProvider.ProviderName,
                ConfigurationSettingValueProvider.ProviderName,
                GlobalSettingValueProvider.ProviderName,
                TenantSettingValueProvider.ProviderName)
            .WithGroup(GroupName, L("Settings:Identity"), GroupOrder)
            .WithParent("Security", L("Settings:Identity.Security"), order: 5)
            .WithOrder(1)
            .WithValueType(ValueType.Boolean),
            new SettingDefinition(
                name: IdentitySettingNames.Security.AdminRoleTwoFactorForceEnabled,
                defaultValue: true.ToString(),
                displayName: L("DisplayName:Abp.Identity.AdminRoleTwoFactorForceEnabled"),
                description: L("Description:Abp.Identity.AdminRoleTwoFactorForceEnabled"),
                isVisibleToClients: false)
            .WithProviders(
                DefaultValueSettingValueProvider.ProviderName,
                ConfigurationSettingValueProvider.ProviderName,
                GlobalSettingValueProvider.ProviderName,
                TenantSettingValueProvider.ProviderName)
            .WithGroup(GroupName, L("Settings:Identity"), GroupOrder)
            .WithParent("Security", L("Settings:Identity.Security"), order: 5)
            .WithOrder(2)
            .WithValueType(ValueType.Boolean),
            new SettingDefinition(
                name: IdentitySettingNames.Security.ProhibitDefaultAdminRole,
                defaultValue: true.ToString(),
                displayName: L("DisplayName:Abp.Identity.ProhibitDefaultAdminRole"),
                description: L("Description:Abp.Identity.ProhibitDefaultAdminRole"),
                isVisibleToClients: false)
            .WithProviders(
                DefaultValueSettingValueProvider.ProviderName,
                ConfigurationSettingValueProvider.ProviderName,
                GlobalSettingValueProvider.ProviderName,
                TenantSettingValueProvider.ProviderName)
            .WithGroup(GroupName, L("Settings:Identity"), GroupOrder)
            .WithParent("Security", L("Settings:Identity.Security"), order: 5)
            .WithOrder(3)
            .WithValueType(ValueType.Boolean),
            new SettingDefinition(
                name: IdentitySettingNames.Security.GenerateRecoveryCodeNumber,
                defaultValue: 10.ToString(),
                displayName: L("DisplayName:Abp.Identity.GenerateRecoveryCodeNumber"),
                description: L("Description:Abp.Identity.GenerateRecoveryCodeNumber"),
                isVisibleToClients: false)
            .WithProviders(
                DefaultValueSettingValueProvider.ProviderName,
                ConfigurationSettingValueProvider.ProviderName,
                GlobalSettingValueProvider.ProviderName,
                TenantSettingValueProvider.ProviderName)
            .WithGroup(GroupName, L("Settings:Identity"), GroupOrder)
            .WithParent("Security", L("Settings:Identity.Security"), order: 5)
            .WithOrder(4)
            .WithValueType(ValueType.Number),

            new SettingDefinition(
                name: IdentitySettingNames.Session.ConcurrentLoginStrategy,
                defaultValue: ConcurrentLoginStrategy.None.ToString(),
                displayName: L("DisplayName:Abp.Identity.Session.ConcurrentLoginStrategy"),
                description: L("Description:Abp.Identity.Session.ConcurrentLoginStrategy"),
                isVisibleToClients: false)
            .WithProviders(
                DefaultValueSettingValueProvider.ProviderName,
                ConfigurationSettingValueProvider.ProviderName,
                GlobalSettingValueProvider.ProviderName,
                TenantSettingValueProvider.ProviderName)
            .WithGroup(GroupName, L("Settings:Identity"), GroupOrder)
            .WithParent("Session", L("Settings:Identity.Session"), order: 6)
            .WithOrder(0)
            .WithOptions([
                new LocalizableValue<string>(resourceName,"ConcurrentLoginStrategy:None",ConcurrentLoginStrategy.None.ToString()),
                new LocalizableValue<string>(resourceName,"ConcurrentLoginStrategy:LogoutFromSameTypeDevicesLimit",ConcurrentLoginStrategy.LogoutFromSameTypeDevicesLimit.ToString()),
                new LocalizableValue<string>(resourceName,"ConcurrentLoginStrategy:LogoutFromSameTypeDevices",ConcurrentLoginStrategy.LogoutFromSameTypeDevices.ToString()),
                new LocalizableValue<string>(resourceName,"ConcurrentLoginStrategy:LogoutFromAllDevices",ConcurrentLoginStrategy.LogoutFromAllDevices.ToString()),
            ]),
            new SettingDefinition(
                name: IdentitySettingNames.Session.LogoutFromSameTypeDevicesLimit,
                defaultValue: "1",
                displayName: L("DisplayName:Abp.Identity.Session.LogoutFromSameTypeDevicesLimit"),
                description: L("Description:Abp.Identity.Session.LogoutFromSameTypeDevicesLimit"),
                isVisibleToClients: false)
            .WithProviders(
                DefaultValueSettingValueProvider.ProviderName,
                ConfigurationSettingValueProvider.ProviderName,
                GlobalSettingValueProvider.ProviderName,
                TenantSettingValueProvider.ProviderName)
            .WithGroup(GroupName, L("Settings:Identity"), GroupOrder)
            .WithParent("Session", L("Settings:Identity.Session"), order: 6)
            .WithOrder(1)
            .WithValueType(ValueType.Number),

            new SettingDefinition(
                name: IdentitySettingNames.Link.UserLoginUri,
                defaultValue: "http://localhost:8080/Account/Login",
                displayName: L("DisplayName:Abp.Identity.Link.UserLoginUri"),
                description: L("Description:Abp.Identity.Link.UserLoginUri"),
                isVisibleToClients: false)
            .WithProviders(
                DefaultValueSettingValueProvider.ProviderName,
                ConfigurationSettingValueProvider.ProviderName,
                GlobalSettingValueProvider.ProviderName,
                TenantSettingValueProvider.ProviderName)
            .WithGroup(GroupName, L("Settings:Identity"), GroupOrder)
            .WithParent("Link", L("Settings:Identity.Link"), order: 8)
            .WithOrder(0)
            .WithValueType(ValueType.String),

            new SettingDefinition(
                name: IdentitySettingNames.Passkey.Enabled,
                defaultValue: false.ToString(),
                displayName: L("DisplayName:Abp.Identity.Passkey.Enabled"),
                description: L("Description:Abp.Identity.Passkey.Enabled"),
                isVisibleToClients: false)
            .WithProviders(
                DefaultValueSettingValueProvider.ProviderName,
                ConfigurationSettingValueProvider.ProviderName,
                GlobalSettingValueProvider.ProviderName,
                TenantSettingValueProvider.ProviderName)
            .WithGroup(GroupName, L("Settings:Identity"), GroupOrder)
            .WithParent("Passkey", L("Settings:Identity.Passkey"), order: 9)
            .WithOrder(0)
            .WithValueType(ValueType.Boolean),
            new SettingDefinition(
                name: IdentitySettingNames.Passkey.MaxinumPasskeysPerUser,
                defaultValue: 10.ToString(),
                displayName: L("DisplayName:Abp.Identity.Passkey.MaxinumPasskeysPerUser"),
                description: L("Description:Abp.Identity.Passkey.MaxinumPasskeysPerUser"),
                isVisibleToClients: false)
            .WithProviders(
                DefaultValueSettingValueProvider.ProviderName,
                ConfigurationSettingValueProvider.ProviderName,
                GlobalSettingValueProvider.ProviderName,
                TenantSettingValueProvider.ProviderName)
            .WithGroup(GroupName, L("Settings:Identity"), GroupOrder)
            .WithParent("Passkey", L("Settings:Identity.Passkey"), order: 9)
            .WithOrder(1)
            .WithValueType(ValueType.Number)
        );
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<IdentityResource>(name);
    }
}
