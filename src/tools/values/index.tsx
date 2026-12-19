import { Auction } from '../../components/Auction'
import values from './values.json'

export default function Values() {
  return <Auction cards={values} noun="价值观" />
}
