// Optional, invented data. Generated with the same XLSX writer as a real export.
function demoFiles(kind){
 const cols=['Project','Team','Hours','Rate'];
 const data=[
  ['Week1',cols,[['P01','Design',4,30],['P02','Research',3,40]]],
  ['Week2',cols,[['P03','Design',2,30],['P04','Research',5,40]]]
 ];
 if(kind==='lookup')data.push(['Directory',['Team','Room'],[['Design','A1'],['Research','D3']]]);
 return data.map(([name,cols,rows])=>new File([toXlsx([{name,cols,rows}])],name+'.xlsx'))
}
