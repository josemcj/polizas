import { errorStrategies } from '@core/errors/errorStrategies'

export const handleErrorByStrategy = (parsedError, context) => {
  const strategy = errorStrategies[parsedError.type] || errorStrategies.default

  strategy({ ...context, error: parsedError })
}
