var abp = abp || {};
(function ($) {

    if (!abp.ajax || !abp.ajax.defaultOpts) {
        throw "abp/jquery library requires the jquery library included to the page!";
    }

    // var headers = abp.ajax.defaultOpts.headers || {};
    // headers['_abpdontwrapresult'] = 'true';

    var abpAjax = abp.ajax;

    // 重写ajax函数, 处理labp请求包装
    abp.ajax = function (userOptions) {
        userOptions = userOptions || {};

        var options = $.extend(true, {}, abp.ajax.defaultOpts, userOptions);

        options.success = undefined;
        options.error = undefined;

        var xhr = null;
        var promise = $.Deferred(function ($dfd) {
            xhr = $.ajax(options)
                .done(function (data, textStatus, jqXHR) {
                    if (jqXHR.getResponseHeader('_AbpWrapResult') === 'true') {
                        abp.ajax.handleWrapAbpResponse(jqXHR, data, userOptions, $dfd);
                    } else {
                        $dfd.resolve(data);
                        userOptions.success && userOptions.success(data);
                    }
                }).fail(function (jqXHR) {
                    if (jqXHR.statusText === 'abort') {
                        //ajax request is abort, ignore error handle.
                        return;
                    }
                    if (jqXHR.getResponseHeader('_AbpErrorFormat') === 'true') {
                        abp.ajax.handleAbpErrorResponse(jqXHR, userOptions, $dfd);
                    } else if (jqXHR.getResponseHeader('_AbpWrapResult') === 'true') {
                        var responseJSON = jqXHR.responseJSON ? jqXHR.responseJSON : JSON.parse(jqXHR.responseText);
                        abp.ajax.handleWrapAbpErrorResponse(jqXHR, responseJSON, userOptions, $dfd);
                    } else {
                        abp.ajax.handleNonAbpErrorResponse(jqXHR, userOptions, $dfd);
                    }
                });
        }).promise();

        promise['jqXHR'] = xhr;

        return promise;
    };

    $.extend(abp.ajax, {
        ...abpAjax,
        /**
         * 处理重复请求异常
         * 异常包含标准 429 Retry-After 头时,执行调用方逻辑
         * @param {any} jqXHR 请求响应数据
         * @param {any} error 错误响应数据
         * @param {any} callback 用户回调函数, 类型: (retryAfter: number, error: any): void
         */
        handleRetryAfterError(jqXHR, error, callback) {
            if (jqXHR?.getResponseHeader && callback) {
                // https://learn.microsoft.com/en-us/microsoft-cloud/dev/dev-proxy/concepts/retry-after-header#how-to-handle-retry-after
                var value = jqXHR.getResponseHeader('retry-after');
                if (value) {
                    const seconds = Number(value);
                    const retryAfter = Number.isNaN(seconds) ? Date.parse(value) - Date.now() : seconds;
                    !Number.isNaN(retryAfter) && callback(retryAfter, error);
                }
            }
        },
        /** 重写abp原生错误处理函数,增加RetryAfter异常处理 */
        handleAbpErrorResponse: function (jqXHR, userOptions, $dfd) {
            var messagePromise = null;

            var responseJSON = jqXHR.responseJSON ? jqXHR.responseJSON : JSON.parse(jqXHR.responseText);

            if (userOptions.abpHandleError !== false) {
                messagePromise = abp.ajax.showError(responseJSON.error);
            }

            /** 处理用户传递的重复请求异常 */
            if (userOptions.handleRetryAfterError) {
                abp.ajax.handleRetryAfterError(jqXHR, responseJSON, userOptions.handleRetryAfterError);
            }

            abp.ajax.logError(responseJSON.error);

            $dfd && $dfd.reject(responseJSON.error, jqXHR);
            userOptions.error && userOptions.error(responseJSON.error, jqXHR);

            if (jqXHR.status === 401 && userOptions.abpHandleError !== false) {
                abp.ajax.handleUnAuthorizedRequest(messagePromise);
            }
        },
        /** 处理请求包装结果 */
        handleWrapAbpResponse: function (jqXHR, data, userOptions, $dfd) {
            if (data.code === '0') {
                $dfd.resolve(data.result);
                userOptions.success && userOptions.success(data.result);
            } else {
                abp.ajax.handleWrapAbpErrorResponse(jqXHR, data, userOptions, $dfd);
            }
        },
        /** 处理请求异常包装结果 */
        handleWrapAbpErrorResponse: function (jqXHR, data, userOptions, $dfd) {
            var messagePromise = null;

            var error = {
                code: data.code,
                message: data.message,
                details: data.details,
                data: data.errorData,
                validationErrors: [],
            };

            if (userOptions.abpHandleError !== false) {
                messagePromise = abp.ajax.showError(error);
            }

            /** 处理用户传递的重复请求异常 */
            if (userOptions.handleRetryAfterError) {
                abp.ajax.handleRetryAfterError(jqXHR, error, userOptions.handleRetryAfterError);
            }

            abp.ajax.logError(error);

            $dfd && $dfd.reject(error, jqXHR);
            userOptions.error && userOptions.error(error, jqXHR);

            if (jqXHR.status === 401 && userOptions.abpHandleError !== false) {
                abp.ajax.handleUnAuthorizedRequest(messagePromise);
            }
        },
    });

})(jQuery);
