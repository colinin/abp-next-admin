$(function () {
    let sendSmsCodeTimer;
    let sendSmsCodeCountDown = 0;
    var authService = labp.account.account;

    var l = abp.localization.getResource('AbpAccount');

    $("#SendVerifyCodeButton").click(function (e) {
        const button = $(this);
        e.preventDefault();

        var isValid = $('#InputForm').validate().element('#PhoneNumberInput');
        if (!isValid) {
            return false;
        }

        var input = $('#InputForm').serializeFormToObject();

        abp.ui.setBusy({ busy: true });
        authService.sendPhoneSigninCode({
            phoneNumber: input.input.phoneNumber,
        }, {
            handleRetryAfterError(retryAfter) {
                handleSendButtonCountDown(button, retryAfter)
            },
        }).then(function () {
            abp.ui.clearBusy();
            handleSendButtonCountDown(button, 60);
        }).catch(function () {
            abp.ui.clearBusy();
        });
    });

    function handleSendButtonCountDown(button, countDown) {
        button.prop('disabled', true);
        sendSmsCodeTimer = setInterval(function () {
            button.text(`${countDown}`);
            if (countDown === 0) {
                clearInterval(sendSmsCodeTimer);
                button.prop('disabled', false);
                button.text(l('SendVerifyCode'));
            }
            countDown--;
        }, 1000);
    }
});
