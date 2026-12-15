import {ErrorLevel} from "./errorLevel";
import {MetaEditLogger} from "./logger";

export class ConsoleErrorLogger extends MetaEditLogger {
    public logError(errorMsg: string) {
        const error = this.getMetaEditError(errorMsg, ErrorLevel.Error);
        console.error(this.formatOutputString(error));
    }

    public logWarning(warningMsg: string) {
        const warning = this.getMetaEditError(warningMsg, ErrorLevel.Warning);
        console.warn(this.formatOutputString(warning));
    }

    public logMessage(logMsg: string) {
        const log = this.getMetaEditError(logMsg, ErrorLevel.Log);
        console.debug(this.formatOutputString(log));
    }
}
