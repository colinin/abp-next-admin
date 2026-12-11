(function () {
    'use strict';

    $(function () {
        const l = abp.localization.getResource('AbpAccount');
        const passkeyButton = $('#PasskeyLoginButton');
        const inputForm = document.getElementById('InputForm');

        if (!passkeyButton.length || !inputForm) {
            return;
        }

        if (!window.SimpleWebAuthnBrowser || !window.SimpleWebAuthnBrowser.browserSupportsWebAuthn()) {
            passkeyButton.hide();
            return;
        }

        const originalText = passkeyButton.text();

        function getHandlerUrl(handler) {
            const url = new URL(window.location.href);
            url.searchParams.set('handler', handler);
            return url.toString();
        }

        function setFormValue(form, name, value) {
            let input = form.querySelector('input[name="' + name + '"]');
            if (!input) {
                input = document.createElement('input');
                input.type = 'hidden';
                input.name = name;
                form.appendChild(input);
            }
            input.value = value || '';
        }

        passkeyButton.on('click', async function () {
            passkeyButton.prop('disabled', true).text(l('PasskeyLogin') + '...');

            try {
                const optionsJson = await labp.account.passkeys.requestOptions();
                const options = typeof optionsJson === 'string'
                    ? JSON.parse(optionsJson)
                    : optionsJson;
                const credential = await window.SimpleWebAuthnBrowser.startAuthentication({
                    optionsJSON: options
                });

                setFormValue(inputForm, 'credentialJson', JSON.stringify(credential));

                inputForm.action = getHandlerUrl('PasskeyLogin');
                inputForm.submit();
            } catch (error) {
                const message = error?.message || l('PasskeyLoginFailed');
                abp.notify.error(message);
                passkeyButton.prop('disabled', false).text(originalText);
            }
        });
    });
})();
