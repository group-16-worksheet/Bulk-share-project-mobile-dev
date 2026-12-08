import { Redirect, useLocalSearchParams } from 'expo-router';
export default function ContributionRedirect(){const params=useLocalSearchParams<{portions?:string}>();return <Redirect href={{pathname:'/complete-contribution',params:{portions:params.portions||'2'}}}/>;}
