using System;
using System.Collections;
using System.Collections.Generic;
using System.Net;
using Volo.Abp.Http;

namespace LINGYUN.Abp.Wrapper
{
    public class ExceptionWrapContext
    {
        public Exception Exception { get; }
        public IServiceProvider ServiceProvider { get; }
        public RemoteServiceErrorInfo ErrorInfo { get; }
        public HttpStatusCode? StatusCode { get; set; }
        public IDictionary<string, string> Headers { get; }
        public ExceptionWrapContext(
            Exception exception,
            RemoteServiceErrorInfo errorInfo,
            IServiceProvider serviceProvider,
            HttpStatusCode? statusCode = null)
        {
            Exception = exception;
            ErrorInfo = errorInfo;
            ServiceProvider = serviceProvider;
            StatusCode = statusCode;
            Headers = new Dictionary<string, string>();
        }

        public ExceptionWrapContext WithCode(string code)
        {
            ErrorInfo.Code = code;
            return this;
        }

        public ExceptionWrapContext WithMessage(string message)
        {
            ErrorInfo.Message = message;
            return this;
        }

        public ExceptionWrapContext WithDetails(string details)
        {
            ErrorInfo.Details = details;
            return this;
        }

        public ExceptionWrapContext WithData(string key, object value)
        {
            ErrorInfo.Data ??= new Dictionary<string, object>();
            ErrorInfo.Data[key] = value;
            return this;
        }

        public ExceptionWrapContext WithData(IDictionary? data)
        {
            ErrorInfo.Data = data;
            return this;
        }

        public ExceptionWrapContext WithHeader(string key, string value)
        {
            Headers[key] = value;
            return this;
        }
    }
}
