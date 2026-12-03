import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassTabBar, tokens } from '@life/design-system';
const items = [{key:'home',label:'홈',symbol:'⌂'},{key:'agent',label:'Agent',symbol:'✧'},{key:'playbook',label:'Playbook',symbol:'▤'},{key:'my',label:'My',symbol:'○'}] as const;
export default function TabLayout() {
  const insets = useSafeAreaInsets();
  return <Tabs screenOptions={{ headerShown: false }} tabBar={({ state, navigation }) => <View style={{ position:'absolute', bottom:Math.max(insets.bottom,tokens.space.md), left:tokens.space.md,right:tokens.space.md,maxWidth:496,alignSelf:'center',width:'94%' }}><GlassTabBar items={items} selected={state.routes[state.index].name} onChange={key => { const route=state.routes.find(r=>r.name===key); if(route){ const event=navigation.emit({type:'tabPress',target:route.key,canPreventDefault:true}); if(!event.defaultPrevented) navigation.navigate(route.name); } }}/></View>}>
    <Tabs.Screen name="home"/><Tabs.Screen name="agent"/><Tabs.Screen name="playbook"/><Tabs.Screen name="my"/>
  </Tabs>;
}
