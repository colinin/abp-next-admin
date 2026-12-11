$(function () {
    var ul = abp.localization.getResource('AbpUi');
    var l = abp.localization.getResource('AbpAccount');

    var _dataTable = $('#PasskeyTable').DataTable(
        abp.libs.datatables.normalizeConfiguration({
            paging: false,
            searching: false,
            info: false,
            ordering: false,
            scrollX: true,
            ajax: function (data, callback) {
                labp.account.myPasskeys.getList().then(function (result) {
                    callback({ data: result.items || [] });
                });
            },
            columnDefs: [
                {
                    title: ul('Actions'),
                    rowAction: {
                        items: [
                            {
                                text: l('RenamePasskey'),
                                action: function (data) {
                                    renamePasskey(data.record);
                                }
                            },
                            {
                                text: ul('Delete'),
                                confirmMessage: function (data) {
                                    var record = data?.record || {};
                                    return l(
                                        'PasskeyWillBeDeletedMessage',
                                        record.name || record.credentialId || ''
                                    );
                                },
                                action: function (data) {
                                    deletePasskey(data.record);
                                }
                            }
                        ]
                    },
                    width: '160px'
                },
                {
                    title: l('PasskeyName'),
                    data: 'name',
                    width: '150px'
                },
                {
                    title: l('PasskeyCreatedAt'),
                    data: 'createdAt',
                    dataFormat: 'datetime',
                    width: '180px'
                },
                {
                    title: l('PasskeyTransports'),
                    data: 'transports',
                    render: function (data) {
                        return (data || []).join(', ');
                    },
                    width: '150px'
                },
                {
                    title: l('PasskeyIsBackedUp'),
                    data: 'isBackedUp',
                    render: function (data) {
                        return data ? ul('Yes') : ul('No');
                    },
                    width: '120px'
                }
            ]
        })
    );

    function refresh() {
        _dataTable.ajax.reload();
    }

    var _renameModal = new abp.ModalManager({
        viewUrl: abp.appPath + 'Account/Components/ProfileManagementGroup/Passkey/RenameModal'
    });

    _renameModal.onResult(function () {
        abp.notify.success(l('PasskeyRenamedSuccessfully'));
        refresh();
    });

    function getWebAuthn() {
        if (!window.SimpleWebAuthnBrowser ||
            !window.SimpleWebAuthnBrowser.browserSupportsWebAuthn()) {
            abp.notify.error(l('PasskeyNotSupported'));
            return null;
        }

        return window.SimpleWebAuthnBrowser;
    }

    function createPasskey() {
        var webAuthn = getWebAuthn();
        if (!webAuthn) {
            return;
        }

        abp.ui.setBusy();

        labp.account.myPasskeys.getCreationOptions()
            .then(function (optionsResponse) {
                var options = typeof optionsResponse.optionsJson === 'string'
                    ? JSON.parse(optionsResponse.optionsJson)
                    : optionsResponse.optionsJson;

                return webAuthn.startRegistration({ optionsJSON: options })
                    .then(function (credential) {
                        return labp.account.myPasskeys.register({
                            credential: credential,
                            state: optionsResponse.state
                        });
                    });
            })
            .then(function () {
                abp.ui.clearBusy();
                abp.notify.success(l('PasskeyAddedSuccessfully'));
                refresh();
            })
            .catch(function (error) {
                abp.ui.clearBusy();
                abp.notify.error(
                    error?.message || l('PasskeyOperationFailed')
                );
            });
    }

    function renamePasskey(record) {
        _renameModal.open({
            credentialId: record.credentialId
        });
    }

    function deletePasskey(record) {
        labp.account.myPasskeys.delete(record.credentialId)
            .then(function () {
                abp.notify.success(l('PasskeyDeletedSuccessfully'));
                refresh();
            })
            .catch(function (error) {
                abp.notify.error(
                    error?.message || l('PasskeyOperationFailed')
                );
            });
    }

    $('#CreatePasskeyButton').click(function (e) {
        e.preventDefault();
        createPasskey();
    });
});
