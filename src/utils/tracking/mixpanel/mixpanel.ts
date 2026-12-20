import mixpanel, { Mixpanel, PropertyDict } from 'mixpanel'

import FeatureFlags from 'utils/featureFlags/featureFlags'

class MixpanelWithCircuitBreaker {
  mixpanelInstance: Mixpanel
  eventMap: Map<string, number>

  constructor(mixpanelInstance: Mixpanel) {
    this.mixpanelInstance = mixpanelInstance
    this.eventMap = new Map<string, number>()
  }

  track(eventName: string, properties: PropertyDict) {
    const useMixpanelLogging = FeatureFlags.getFeatureFlagValue(
      FeatureFlags.featureFlags.useSocrataSodaV3Api
    ) as boolean

    if (useMixpanelLogging) {
      const currentEventCount = this.eventMap.get(eventName) ?? 0
      if (currentEventCount % 100 === 0) {
        console.log('\n\n\nprinting event logs:\n\n\n')
        console.log([...this.eventMap.entries()])
      }
      this.eventMap.set(eventName, currentEventCount + 1)

      return this.mixpanelInstance.track(eventName, properties)
    }
  }
}

const getMixpanelInstance = () => {
  if (process.env.MIXPANEL_PROJECT_ID) {
    const mixpanelInstance = mixpanel.init(process.env.MIXPANEL_PROJECT_ID)
    return new MixpanelWithCircuitBreaker(mixpanelInstance)
  }
  return undefined
}

export default getMixpanelInstance
