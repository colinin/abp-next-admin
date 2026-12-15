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
         */
        handleRetryAfterError(jqXHR, callback) {
            if (jqXHR?.getResponseHeader && callback) {
                var retryAfterHeader = jqXHR.getResponseHeader('retry-after');
                if (retryAfterHeader) {
                    var retryAfter = Number(retryAfterHeader);
                    Number.isInteger(retryAfter) && callback(retryAfter);
                }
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
                abp.ajax.handleRetryAfterError(jqXHR, userOptions.handleRetryAfterError);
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
