$(function () {
    let sendEmailVerifyCodeTimer;
    let sendEmailVerifyCodeCountDown = 0;
    var authService = labp.account.account;

    var l = abp.localization.getResource('AbpAccount');
    var il = abp.localization.getResource('AbpIdentity');

    $("#SendVerifyCodeButton")?.click(function (e) {
        const button = $(this);
        e.preventDefault();

        var isValid = $('#InputForm').validate().element('#EmailAddressInput');
        if (!isValid) {
            return false;
        }

        var formModel = $('#InputForm').serializeFormToObject();
        var sendEmailVerifyCodeInternal = (Number)($('#SendEmailVerifyCodeInternal').val());
        if (!sendEmailVerifyCodeInternal) {
            sendEmailVerifyCodeInternal = 1;
        }

        abp.ui.setBusy({ busy: true });
        authService.sendEmailRegisterCode({
            emailAddress: formModel.input.emailAddress,
        }, {
            handleRetryAfterError(retryAfter) {
                handleSendButtonCountDown(button, retryAfter)
            },
        }).then(function () {
            abp.ui.clearBusy();
            handleSendButtonCountDown(button, sendEmailVerifyCodeInternal * 60);
        }).catch(function () {
            abp.ui.clearBusy();
        });
    });

    function handleSendButtonCountDown(button, countDown) {
        button.prop('disabled', true);
        sendEmailVerifyCodeTimer = setInterval(function () {
            button.text(`${countDown}`);
            if (countDown === 0) {
                clearInterval(sendEmailVerifyCodeTimer);
                button.prop('disabled', false);
                button.text(l('SendVerifyCode'));
            }
            countDown--;
        }, 1000);
    }
});
