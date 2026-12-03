import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { tokens } from '@life/design-system';
import { tabs } from '../../src/navigation';

// On iOS 26 the system renders Liquid Glass; older iOS uses its own tab appearance.
// Do not supply a custom background or overlay the native tab bar.
export default function TabLayout() {
  return <NativeTabs tintColor={tokens.color.ink}>
    {tabs.map(tab => <NativeTabs.Trigger key={tab.key} name={tab.key}>
      <NativeTabs.Trigger.Icon sf={tab.sf}/>
      <NativeTabs.Trigger.Label>{tab.label}</NativeTabs.Trigger.Label>
    </NativeTabs.Trigger>)}
  </NativeTabs>;
}
