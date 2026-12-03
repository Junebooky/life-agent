import { Tabs } from 'expo-router';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassTabBar, tokens } from '@life/design-system';
import { tabs as items } from '../../src/navigation';
export default function TabLayout() {
  const insets = useSafeAreaInsets();
  return <Tabs screenOptions={{ headerShown: false }} tabBar={({ state, navigation }) => <View role={Platform.OS === 'web' ? 'navigation' : undefined} aria-label="주 메뉴" style={{ position:'absolute', bottom:Math.max(insets.bottom,tokens.space.md), left:0,right:0,alignItems:'center',paddingHorizontal:tokens.space.md }}><View style={{width:'100%',maxWidth:496}}><GlassTabBar items={items} selected={state.routes[state.index].name} onChange={key => { const route=state.routes.find(r=>r.name===key); if(route){ const event=navigation.emit({type:'tabPress',target:route.key,canPreventDefault:true}); if(!event.defaultPrevented) navigation.navigate(route.name); } }}/></View></View>}>
    <Tabs.Screen name="home"/><Tabs.Screen name="agent"/><Tabs.Screen name="playbook"/><Tabs.Screen name="my"/>
  </Tabs>;
}
